# Puente local entre MatuTrade y el MetaTrader 5 abierto en este computador.
# Lee un JSON por stdin y escribe un JSON por stdout. No recibe ni guarda contraseñas.
import json
import math
import sys

import MetaTrader5 as mt5

RET_TEXT = {
    10004: "El broker pidió recotizar. Inténtalo de nuevo.",
    10006: "El broker rechazó la orden.",
    10013: "La orden no es válida para este símbolo.",
    10014: "El volumen no es válido para este símbolo.",
    10015: "El precio no es válido.",
    10016: "El stop o el objetivo no cumplen la distancia mínima del broker.",
    10018: "El mercado está cerrado.",
    10019: "No hay margen suficiente en la cuenta.",
    10027: "Activa Trading algorítmico en MetaTrader 5 y vuelve a intentarlo.",
    10030: "El broker no aceptó el tipo de llenado de la orden.",
}


def reply(payload):
    sys.stdout.write(json.dumps(payload, ensure_ascii=False))
    sys.stdout.flush()


def fail(message, **extra):
    reply({"ok": False, "error": message, **extra})


def connect():
    if mt5.initialize():
        return True
    code, detail = mt5.last_error()
    if code == -6:
        fail("MetaTrader 5 pide iniciar sesión. Completa el login en el terminal y vuelve a intentarlo.")
    elif code == -10005:
        fail("Abre MetaTrader 5 en este computador, inicia sesión y vuelve a intentarlo.")
    else:
        fail(f"No se pudo conectar con MetaTrader 5 ({detail}).")
    return False


def account_view():
    terminal = mt5.terminal_info()
    account = mt5.account_info()
    if terminal is None or account is None:
        return None
    mode = {0: "demo", 1: "concurso", 2: "real"}.get(int(account.trade_mode), "real")
    return {
        "login": str(account.login),
        "server": account.server,
        "mode": mode,
        "currency": account.currency,
        "tradeAllowed": bool(account.trade_allowed),
        "algoAllowed": bool(terminal.trade_allowed),
        "connected": bool(terminal.connected),
    }


ALIASES = {
    "NAS100": "USTEC",
    "SPX500": "US500",
    "GER40": "DE30",
    "NDX": "USTEC",
    "SPX": "US500",
    "DAX": "DE30",
}


def resolve_symbol(symbol):
    raw = "".join(ch for ch in str(symbol or "").upper() if ch.isalnum())
    want = ALIASES.get(raw, raw)
    if not want:
        return None
    names = [item.name for item in (mt5.symbols_get() or [])]
    exact = [name for name in names if name.upper() == want]
    if exact:
        return exact[0]
    ranked = []
    for name in names:
        compact = "".join(ch for ch in name.upper() if ch.isalnum())
        if compact == want or (compact.startswith(want) and compact[len(want):].isalnum() and len(compact) - len(want) <= 4):
            ranked.append(name)
    # El contrato estándar va antes que variantes como USTEC_x100m o XAUUSD247m.
    ranked.sort(key=lambda name: ("_" in name or "247" in name.upper(), len(name), name))
    return ranked[0] if ranked else None


def filling_modes(info):
    mode = int(getattr(info, "filling_mode", 0) or 0)
    order = []
    if mode & 1:
        order.append(mt5.ORDER_FILLING_FOK)
    if mode & 2:
        order.append(mt5.ORDER_FILLING_IOC)
    order.append(mt5.ORDER_FILLING_RETURN)
    # Sin duplicados y en el orden que el símbolo declara.
    seen = []
    for item in order:
        if item not in seen:
            seen.append(item)
    return seen


def normalize_volume(info, lot):
    step = float(info.volume_step or 0.01)
    minimum = float(info.volume_min or step)
    maximum = float(info.volume_max or lot)
    steps = math.floor((float(lot) / step) + 1e-9)
    volume = round(steps * step, 8)
    if volume < minimum:
        volume = minimum
    if volume > maximum:
        raise ValueError("El lote supera el máximo de este símbolo en el broker.")
    return volume


def round_price(info, value):
    return round(float(value), int(info.digits))


def build_order(body):
    symbol = resolve_symbol(body.get("symbol"))
    if not symbol:
        raise ValueError(f"El broker no tiene el símbolo {body.get('symbol')}.")
    if not mt5.symbol_select(symbol, True):
        raise ValueError(f"No se pudo activar {symbol} en MetaTrader 5.")
    info = mt5.symbol_info(symbol)
    tick = mt5.symbol_info_tick(symbol)
    if info is None or tick is None:
        raise ValueError(f"MetaTrader 5 no entregó el precio de {symbol}.")
    direction = "sell" if body.get("direction") == "sell" else "buy"
    requested = float(body.get("lot") or 0)
    volume = normalize_volume(info, requested)
    price = float(tick.ask if direction == "buy" else tick.bid)
    if price <= 0 or float(tick.bid) <= 0 or float(tick.ask) <= 0:
        raise ValueError(f"El mercado de {symbol} está cerrado en el broker.")
    # El gráfico y el broker no cotizan igual. Se conserva la misma distancia de stop y objetivo desde el precio de ahora.
    entry = float(body.get("entry") or 0)
    stop_in = float(body.get("stopLoss"))
    target_in = float(body.get("takeProfit"))
    if entry > 0:
        stop_dist = abs(entry - stop_in)
        target_dist = abs(target_in - entry)
        if stop_dist <= 0 or target_dist <= 0:
            raise ValueError("La señal no trae una distancia válida de stop y objetivo.")
        stop = price - stop_dist if direction == "buy" else price + stop_dist
        target = price + target_dist if direction == "buy" else price - target_dist
    else:
        stop = stop_in
        target = target_in
    stop = round_price(info, stop)
    target = round_price(info, target)
    point = float(info.point or 0) or 10 ** (-int(info.digits))
    min_dist = float(info.trade_stops_level or 0) * point
    if direction == "buy":
        if not (stop < price < target):
            raise ValueError("El precio actual ya no deja el stop debajo y el objetivo arriba.")
        if min_dist and (price - stop < min_dist or target - price < min_dist):
            raise ValueError("El stop o el objetivo quedaron más cerca de lo que permite el broker.")
        order_type = mt5.ORDER_TYPE_BUY
    else:
        if not (target < price < stop):
            raise ValueError("El precio actual ya no deja el objetivo debajo y el stop arriba.")
        if min_dist and (stop - price < min_dist or price - target < min_dist):
            raise ValueError("El stop o el objetivo quedaron más cerca de lo que permite el broker.")
        order_type = mt5.ORDER_TYPE_SELL
    return {
        "symbol": symbol,
        "direction": direction,
        "volume": volume,
        "price": round_price(info, price),
        "bid": float(tick.bid),
        "ask": float(tick.ask),
        "stopLoss": stop,
        "takeProfit": target,
        "digits": int(info.digits),
        "orderType": order_type,
        "filling": filling_modes(info),
    }


def preview(body):
    account = account_view()
    if not account or not account["connected"]:
        fail("MetaTrader 5 no está conectado al broker.")
        return
    order = build_order(body)
    reply({
        "ok": True,
        "account": account,
        "order": {
            **{key: order[key] for key in ("symbol", "direction", "volume", "price", "bid", "ask", "stopLoss", "takeProfit", "digits")},
            "requestedLot": float(body.get("lot") or 0),
        },
    })


def send(body):
    account = account_view()
    if not account or not account["connected"]:
        fail("MetaTrader 5 no está conectado al broker.")
        return
    if not account["tradeAllowed"]:
        fail("Esta cuenta de MetaTrader no permite operar.")
        return
    if not account["algoAllowed"]:
        fail("Activa Trading algorítmico en MetaTrader 5 y vuelve a intentarlo.")
        return
    order = build_order(body)
    comment = str(body.get("comment") or "MatuTrade")[:31]
    last = None
    for filling in order["filling"]:
        request = {
            "action": mt5.TRADE_ACTION_DEAL,
            "symbol": order["symbol"],
            "volume": order["volume"],
            "type": order["orderType"],
            "price": order["price"],
            "sl": order["stopLoss"],
            "tp": order["takeProfit"],
            "deviation": 30,
            "magic": 501503,
            "comment": comment,
            "type_time": mt5.ORDER_TIME_GTC,
            "type_filling": filling,
        }
        result = mt5.order_send(request)
        last = result
        if result is None:
            continue
        if result.retcode == mt5.TRADE_RETCODE_DONE:
            reply({
                "ok": True,
                "account": account,
                "order": {
                    "ticket": str(result.order or result.deal),
                    "deal": str(result.deal),
                    "symbol": order["symbol"],
                    "direction": order["direction"],
                    "volume": float(result.volume or order["volume"]),
                    "price": float(result.price or order["price"]),
                    "stopLoss": order["stopLoss"],
                    "takeProfit": order["takeProfit"],
                },
            })
            return
        if result.retcode != 10030:
            break
    if last is None:
        code, detail = mt5.last_error()
        fail(f"MetaTrader 5 no respondió ({detail or code}).")
        return
    fail(RET_TEXT.get(int(last.retcode), last.comment or f"El broker rechazó la orden ({last.retcode})."), retcode=int(last.retcode))


TIMEFRAMES = {
    "15m": "TIMEFRAME_M15",
    "1h": "TIMEFRAME_H1",
    "4h": "TIMEFRAME_H4",
    "1d": "TIMEFRAME_D1",
}


def rates(body):
    """Velas históricas del broker con su spread (en precio) por vela."""
    symbol = resolve_symbol(body.get("symbol"))
    if not symbol:
        raise ValueError(f"El broker no tiene el símbolo {body.get('symbol')}.")
    if not mt5.symbol_select(symbol, True):
        raise ValueError(f"No se pudo activar {symbol} en MetaTrader 5.")
    tf_name = TIMEFRAMES.get(str(body.get("timeframe") or "1h"))
    if not tf_name:
        raise ValueError("Temporalidad no soportada.")
    count = max(100, min(int(body.get("count") or 20000), 100000))
    data = None
    # El terminal limita las velas guardadas: si pide más de las que hay, se prueba con menos.
    for size in (count, 50000, 30000, 20000, 10000, 5000):
        if size > count:
            continue
        data = mt5.copy_rates_from_pos(symbol, getattr(mt5, tf_name), 0, size)
        if data is not None and len(data) > 0:
            break
    if data is None or len(data) == 0:
        code, detail = mt5.last_error()
        raise ValueError(f"MetaTrader 5 no entregó velas de {symbol} ({detail}).")
    info = mt5.symbol_info(symbol)
    point = float(info.point or 0) or 10 ** (-int(info.digits))
    out = [
        [int(row["time"]) * 1000, float(row["open"]), float(row["high"]), float(row["low"]), float(row["close"]),
         float(row["tick_volume"]), round(float(row["spread"]) * point, 10)]
        for row in data
    ]
    reply({"ok": True, "symbol": symbol, "digits": int(info.digits), "point": point, "rates": out})


def main():
    try:
        body = json.loads(sys.stdin.read() or "{}")
    except json.JSONDecodeError:
        fail("La orden llegó incompleta.")
        return
    action = body.get("action") or "status"
    if not connect():
        return
    try:
        if action == "status":
            account = account_view()
            if not account:
                fail("MetaTrader 5 no entregó la cuenta. Inicia sesión en el terminal.")
                return
            reply({"ok": True, "account": account})
        elif action == "preview":
            preview(body)
        elif action == "open":
            send(body)
        elif action == "rates":
            rates(body)
        else:
            fail("Esa acción de MetaTrader no existe.")
    except ValueError as err:
        fail(str(err))
    except Exception as err:
        fail(str(err) or "No se pudo hablar con MetaTrader 5.")
    finally:
        mt5.shutdown()


if __name__ == "__main__":
    main()

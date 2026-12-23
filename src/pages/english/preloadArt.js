/** Pide los dibujos antes de mostrarlos, para que un juego no arranque con fichas vacías. */
export function preloadArt(names) {
  for (const name of new Set(names.join(' ').split(' '))) {
    if (name && !/^(i|n|color|feel)-|^lori$/.test(name)) new Image().src = `/english/art/${name}.svg`;
  }
}

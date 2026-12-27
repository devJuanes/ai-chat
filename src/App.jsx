import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import MatuTradeLanding from './pages/MatuTradeLanding';
import GoogleAnalytics from './components/seo/GoogleAnalytics';
import ScrollToTop from './components/ScrollToTop';
import { magrookFromGrok } from './lib/magrookPaths';
import { isEnglishPath } from './lib/englishPaths';
import { isTiendaPath } from './lib/matiendaPaths';
import { EDU_LANDING, isEduCreatorHost } from './lib/eduPaths';

const AppLayout = lazy(() => import('./layouts/AppLayout'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const ImaginePage = lazy(() => import('./pages/ImaginePage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const UsagePage = lazy(() => import('./pages/UsagePage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const ForecastsPage = lazy(() => import('./pages/ForecastsPage'));
const BotsPage = lazy(() => import('./pages/BotsPage'));
const BotDetailPage = lazy(() => import('./pages/BotDetailPage'));
const InboxPage = lazy(() => import('./pages/InboxPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const EnglishAuth = lazy(() => import('./pages/english/EnglishAuth'));
const EnglishWaitlist = lazy(() => import('./pages/english/EnglishWaitlist'));
const EnglishWaitlistDone = lazy(() => import('./pages/english/EnglishWaitlist').then((m) => ({ default: m.EnglishWaitlistDone })));
const SharePage = lazy(() => import('./pages/SharePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const ModelsPage = lazy(() => import('./pages/ModelsPage'));
const ModelDetailPage = lazy(() => import('./pages/ModelDetailPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const ConnectSizorPage = lazy(() => import('./pages/ConnectSizorPage'));
const EduLayout = lazy(() => import('./pages/edu/EduLayout'));
const EduHome = lazy(() => import('./pages/edu/EduHome'));
const EduCreate = lazy(() => import('./pages/edu/EduCreate'));
const EduRoutesPage = lazy(() => import('./pages/edu/EduRoutesPage'));
const EduCertificatesPage = lazy(() => import('./pages/edu/EduCertificatesPage'));
const CommunityShell = lazy(() => import('./pages/edu/community/CommunityShell'));
const CommunityHome = lazy(() => import('./pages/edu/community/CommunityHome'));
const CommunityBoard = lazy(() => import('./pages/edu/community/CommunityBoard'));
const ChallengesView = lazy(() => import('./pages/edu/community/ChallengesView'));
const ProjectsView = lazy(() => import('./pages/edu/community/ProjectsView'));
const GroupsView = lazy(() => import('./pages/edu/community/GroupsView'));
const EventsView = lazy(() => import('./pages/edu/community/EventsView'));
const ActivityView = lazy(() => import('./pages/edu/community/Board').then((mod) => ({ default: mod.ActivityView })));
const CalendarView = lazy(() => import('./pages/edu/community/Board').then((mod) => ({ default: mod.CalendarView })));
const CoursesView = lazy(() => import('./pages/edu/community/Board').then((mod) => ({ default: mod.CoursesView })));
const GroupDetail = lazy(() => import('./pages/edu/community/Board').then((mod) => ({ default: mod.GroupDetail })));
const JoinGroup = lazy(() => import('./pages/edu/community/Board').then((mod) => ({ default: mod.JoinGroup })));
const StreaksView = lazy(() => import('./pages/edu/community/Board').then((mod) => ({ default: mod.StreaksView })));
const EduCoins = lazy(() => import('./pages/edu/EduCoins'));
const EduForumPost = lazy(() => import('./pages/edu/EduForumPost'));
const EduProfile = lazy(() => import('./pages/edu/EduProfile'));
const EduEvents = lazy(() => import('./pages/edu/EduEvents'));
const EduCourse = lazy(() => import('./pages/edu/EduCourse'));
const EduCertificate = lazy(() => import('./pages/edu/EduCertificate'));
const EduSupport = lazy(() => import('./pages/edu/EduSupport'));
const EduAbout = lazy(() => import('./pages/edu/EduAbout'));
const EduCalendar = lazy(() => import('./pages/edu/EduCalendar'));
const EduVerify = lazy(() => import('./pages/edu/EduVerify'));
const EduCreatorHero = lazy(() => import('./pages/EduCreatorHero'));
const MagrookLanding = lazy(() => import('./pages/MagrookLanding'));
const MagrookLayout = lazy(() => import('./pages/magrook/MagrookLayout'));
const MagrookHome = lazy(() => import('./pages/magrook/MagrookHome'));
const MagrookFlow = lazy(() => import('./pages/magrook/MagrookFlow'));
const MagrookChat = lazy(() => import('./pages/magrook/MagrookChat'));
const MagrookExplore = lazy(() => import('./pages/magrook/MagrookExplore'));
const MagrookAbout = lazy(() => import('./pages/magrook/MagrookAbout'));
const MagrookSupport = lazy(() => import('./pages/magrook/MagrookSupport'));
const MatuTradeLayout = lazy(() => import('./pages/matutrade/MatuTradeLayout'));
const MatuTradeHome = lazy(() => import('./pages/matutrade/MatuTradeHome'));
const MatuTradeBook = lazy(() => import('./pages/matutrade/MatuTradeBook'));
const MatuTradeChat = lazy(() => import('./pages/matutrade/MatuTradeChat'));
const MatuTradeExplore = lazy(() => import('./pages/matutrade/MatuTradeExplore'));
const MatuTradeAbout = lazy(() => import('./pages/matutrade/MatuTradeAbout'));
const AcademyPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.AcademyPage })));
const AdminDeskPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.AdminDeskPage })));
const AlertsPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.AlertsPage })));
const BotPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.BotPage })));
const ChartPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.ChartPage })));
const CommunityPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.CommunityPage })));
const HelpDeskPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.HelpDeskPage })));
const JournalPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.JournalPage })));
const LessonPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.LessonPage })));
const PlannerPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.PlannerPage })));
const PlansPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.PlansPage })));
const PublicMarketPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.PublicMarketPage })));
const RadarPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.RadarPage })));
const ReportsPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.ReportsPage })));
const TradeSettingsPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.SettingsPage })));
const SimulatorPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.SimulatorPage })));
const StrategiesPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.StrategiesPage })));
const WelcomePage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.WelcomePage })));
const PublicGlossaryPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.PublicGlossaryPage })));
const PublicBlogPage = lazy(() => import('./pages/matutrade/DeskPages').then((mod) => ({ default: mod.PublicBlogPage })));
// Trae el curso completo: aparte, para que no lo descarguen las demás apps.
const MatuEnglishLanding = lazy(() => import('./pages/MatuEnglishLanding'));
const EnglishLayout = lazy(() => import('./pages/english/EnglishLayout'));
const EnglishHome = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishHome })));
const EnglishPath = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishPath })));
const EnglishPlacement = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishPlacement })));
const EnglishLesson = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishLesson })));
const EnglishReview = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishReview })));
const EnglishSpeak = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishSpeak })));
// const EnglishTutor = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishTutor })));
const EnglishProgress = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishProgress })));
const EnglishSettings = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishSettings })));
const EnglishHelp = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishHelp })));
const EnglishStories = lazy(() => import('./pages/english/EnglishStories').then((mod) => ({ default: mod.EnglishStories })));
const EnglishStory = lazy(() => import('./pages/english/EnglishStories').then((mod) => ({ default: mod.EnglishStory })));
const EnglishKids = lazy(() => import('./pages/english/EnglishKids').then((mod) => ({ default: mod.EnglishKids })));
const EnglishKidsTopic = lazy(() => import('./pages/english/EnglishKids').then((mod) => ({ default: mod.EnglishKidsTopic })));
const EnglishCall = lazy(() => import('./pages/english/EnglishCall').then((mod) => ({ default: mod.EnglishCall })));
const EnglishChat = lazy(() => import('./pages/english/EnglishChat').then((mod) => ({ default: mod.EnglishChat })));
const EnglishProfile = lazy(() => import('./pages/english/EnglishProfile').then((mod) => ({ default: mod.EnglishProfile })));
const EnglishCourses = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishCourses })));
const EnglishAbout = lazy(() => import('./pages/english/EnglishPages').then((mod) => ({ default: mod.EnglishAbout })));
const MatiendaLanding = lazy(() => import('./pages/matienda/MatiendaLanding'));
const MatiendaAuth = lazy(() => import('./pages/matienda/MatiendaAuth'));
const MatiendaInvite = lazy(() => import('./pages/matienda/Invite'));
const MatiendaPanel = lazy(() => import('./pages/matienda/PanelLayout'));
const MatiendaDashboard = lazy(() => import('./pages/matienda/Dashboard'));
const MatiendaProducts = lazy(() => import('./pages/matienda/Products'));
const MatiendaProductForm = lazy(() => import('./pages/matienda/ProductForm'));
const MatiendaOrders = lazy(() => import('./pages/matienda/Orders'));
const MatiendaOrder = lazy(() => import('./pages/matienda/Orders').then((mod) => ({ default: mod.OrderPage })));
const MatiendaMessages = lazy(() => import('./pages/matienda/Messages'));
const MatiendaReviews = lazy(() => import('./pages/matienda/Reviews'));
const MatiendaTeam = lazy(() => import('./pages/matienda/Team'));
const MatiendaActivity = lazy(() => import('./pages/matienda/Activity'));
const MatiendaSettings = lazy(() => import('./pages/matienda/StoreSettings'));
const MatiendaStock = lazy(() => import('./pages/matienda/Inventory'));
const MatiendaCustomers = lazy(() => import('./pages/matienda/Customers'));
const MatiendaProfits = lazy(() => import('./pages/matienda/Profits'));
const MatiendaWallet = lazy(() => import('./pages/matienda/Wallet'));
const MatiendaPayouts = lazy(() => import('./pages/matienda/Payouts'));
const MatiendaCoupons = lazy(() => import('./pages/matienda/Coupons'));
const MatiendaHelp = lazy(() => import('./pages/matienda/help/HelpCenter'));
const MatiendaCase = lazy(() => import('./pages/matienda/help/HelpCenter').then((mod) => ({ default: mod.PublicCase })));
const MatiendaLegal = lazy(() => import('./pages/matienda/help/Legal'));
const MatiendaSupport = lazy(() => import('./pages/matienda/help/Support'));
const MatiendaCases = lazy(() => import('./pages/matienda/help/Cases'));
const MatiendaShare = lazy(() => import('./pages/matienda/Share'));
const ShopLayout = lazy(() => import('./pages/matienda/shop/ShopLayout'));
const ShopHome = lazy(() => import('./pages/matienda/shop/ShopHome'));
const ShopProduct = lazy(() => import('./pages/matienda/shop/ShopProduct'));
const ShopCheckout = lazy(() => import('./pages/matienda/shop/ShopCheckout'));
const ShopPurchases = lazy(() => import('./pages/matienda/shop/ShopPurchases'));
const ShopPay = lazy(() => import('./pages/matienda/shop/ShopPay'));
const ShopOrder = lazy(() => import('./pages/matienda/shop/ShopOrder'));

function BotsIndexRedirect() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const tab =
    params.has('meta_error') || params.has('meta_connected')
      ? 'canales'
      : 'agentes';
  return <Navigate to={{ pathname: `/bots/${tab}`, search }} replace />;
}

function CoinsRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/edu/monedas${search}`} replace />;
}

function GrokRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={`${magrookFromGrok(pathname)}${search}`} replace />;
}

/** En educreator.matubyte.com la raíz abre la landing de EduCreator. */
function RootEntry() {
  if (typeof window !== 'undefined' && isEduCreatorHost(window.location.hostname)) {
    return <Navigate to={EDU_LANDING} replace />;
  }
  return <LandingPage />;
}

/** Mientras carga una pantalla de MatuEnglish se ve su fondo, no un destello blanco. */
function RouteFallback() {
  const { pathname } = useLocation();
  if (isTiendaPath(pathname)) return <div className="h-dvh bg-ti-canvas" />;
  return isEnglishPath(pathname) ? <div className="h-dvh bg-en-bg" /> : null;
}

export default function App() {
  return (
    <>
      <GoogleAnalytics />
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<RootEntry />} />
        <Route path="/acerca" element={<AboutPage />} />
        <Route path="/productos" element={<ProductsPage />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="/modelos" element={<ModelsPage />} />
        <Route path="/modelos/:modelId" element={<ModelDetailPage />} />
        <Route path="/precios" element={<PricingPage />} />
        <Route path="/privacidad" element={<PrivacyPage />} />
        <Route path="/terminos" element={<TermsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/matuenglish/login" element={<EnglishAuth />} />
        <Route path="/matuenglish/registro" element={<EnglishAuth register />} />
        <Route path="/matuenglish/lista-de-espera" element={<EnglishWaitlist />} />
        <Route path="/matuenglish/lista-de-espera/listo" element={<EnglishWaitlistDone />} />
        <Route path="/matutrade/login" element={<LoginPage app="matutrade" />} />
        <Route path="/matutrade/registro" element={<RegisterPage app="matutrade" />} />
        <Route path="/magrook/login" element={<LoginPage app="magrook" />} />
        <Route path="/magrook/registro" element={<RegisterPage app="magrook" />} />
        <Route path="/educreator/login" element={<LoginPage app="edu" />} />
        <Route path="/educreator/registro" element={<RegisterPage app="edu" />} />
        <Route path="/conectar-sizor" element={<ConnectSizorPage />} />
        <Route path="/s/:token" element={<SharePage />} />

        <Route path="/educreator" element={<EduCreatorHero />} />
        <Route path="/magrook" element={<MagrookLanding />} />
        <Route path="/matutrade" element={<MatuTradeLanding />} />
        <Route path="/matuenglish" element={<MatuEnglishLanding />} />
        <Route path="/matienda" element={<MatiendaLanding />} />
        <Route path="/matienda/login" element={<MatiendaAuth key="login" />} />
        <Route path="/matienda/registro" element={<MatiendaAuth key="registro" register />} />
        <Route path="/matienda/invitacion" element={<MatiendaInvite />} />
        <Route path="/matienda/ayuda" element={<MatiendaHelp />} />
        <Route path="/matienda/ayuda/caso/:token" element={<MatiendaCase />} />
        <Route path="/matienda/terminos" element={<MatiendaLegal key="terminos" />} />
        <Route path="/matienda/privacidad" element={<MatiendaLegal key="privacidad" privacy />} />
        <Route element={<MatiendaPanel />}>
          <Route path="/matienda/panel" element={<MatiendaDashboard />} />
          <Route path="/matienda/productos" element={<MatiendaProducts />} />
          <Route path="/matienda/productos/nuevo" element={<MatiendaProductForm />} />
          <Route path="/matienda/productos/:productId" element={<MatiendaProductForm />} />
          <Route path="/matienda/pedidos" element={<MatiendaOrders />} />
          <Route path="/matienda/pedidos/:orderId" element={<MatiendaOrder />} />
          <Route path="/matienda/mensajes/:orderId?" element={<MatiendaMessages />} />
          <Route path="/matienda/resenas" element={<MatiendaReviews />} />
          <Route path="/matienda/equipo" element={<MatiendaTeam />} />
          <Route path="/matienda/equipo/actividad" element={<MatiendaActivity />} />
          <Route path="/matienda/tienda" element={<MatiendaSettings />} />
          <Route path="/matienda/inventario" element={<MatiendaStock />} />
          <Route path="/matienda/clientes" element={<MatiendaCustomers />} />
          <Route path="/matienda/ganancias" element={<MatiendaProfits />} />
          <Route path="/matienda/billetera" element={<MatiendaWallet />} />
          <Route path="/matienda/retiros" element={<MatiendaPayouts />} />
          <Route path="/matienda/cupones" element={<MatiendaCoupons />} />
          <Route path="/matienda/compartir" element={<MatiendaShare />} />
          <Route path="/matienda/soporte/:token?" element={<MatiendaSupport />} />
          <Route path="/matienda/casos/:caseId?" element={<MatiendaCases />} />
          <Route path="/matienda/*" element={<Navigate to="/matienda/panel" replace />} />
        </Route>
        {/* Tienda pública de cada negocio */}
        <Route path="/t/:slug/pedido/:token" element={<ShopOrder />} />
        <Route path="/t/:slug" element={<ShopLayout />}>
          <Route path="compras" element={<ShopPurchases />} />
          <Route index element={<ShopHome />} />
          <Route path="c/:categoryLink" element={<ShopHome />} />
          <Route path="p/:productId" element={<ShopProduct />} />
          <Route path="pedir" element={<ShopCheckout />} />
          <Route path="pago/:token" element={<ShopPay />} />
        </Route>
        <Route element={<EnglishLayout />}>
          <Route path="/matuenglish/hoy" element={<EnglishHome />} />
          <Route path="/matuenglish/ruta" element={<EnglishPath />} />
          <Route path="/matuenglish/nivel" element={<EnglishPlacement />} />
          <Route path="/matuenglish/leccion/:lessonId" element={<EnglishLesson />} />
          <Route path="/matuenglish/repaso" element={<EnglishReview />} />
          <Route path="/matuenglish/historias" element={<EnglishStories />} />
          <Route path="/matuenglish/historias/:storyId" element={<EnglishStory />} />
          <Route path="/matuenglish/ninos" element={<EnglishKids />} />
          <Route path="/matuenglish/ninos/:topicId" element={<EnglishKidsTopic />} />
          <Route path="/matuenglish/llamada" element={<EnglishCall />} />
          <Route path="/matuenglish/chat" element={<EnglishChat />} />
          <Route path="/matuenglish/perfil" element={<EnglishProfile />} />
          <Route path="/matuenglish/cursos" element={<EnglishCourses />} />
          <Route path="/matuenglish/hablar" element={<EnglishSpeak />} />
          {/* <Route path="/matuenglish/tutor" element={<EnglishTutor />} /> */}
          <Route path="/matuenglish/tutor" element={<Navigate to="/matuenglish/hoy" replace />} />
          <Route path="/matuenglish/progreso" element={<EnglishProgress />} />
          <Route path="/matuenglish/ajustes" element={<EnglishSettings />} />
          <Route path="/matuenglish/ayuda" element={<EnglishHelp />} />
          <Route path="/matuenglish/acerca" element={<EnglishAbout />} />
        </Route>
        <Route path="/matutrade/mercados/:symbol" element={<PublicMarketPage />} />
        <Route path="/matutrade/glosario" element={<PublicGlossaryPage />} />
        <Route path="/matutrade/blog" element={<PublicBlogPage />} />
        <Route path="/matutrade/blog/:slug" element={<PublicBlogPage />} />
        <Route element={<MatuTradeLayout />}>
          <Route path="/matutrade/bienvenida" element={<WelcomePage />} />
          <Route path="/matutrade/radar" element={<RadarPage />} />
          <Route path="/matutrade/grafico" element={<ChartPage />} />
          <Route path="/matutrade/plan" element={<PlannerPage />} />
          <Route path="/matutrade/alertas" element={<AlertsPage />} />
          <Route path="/matutrade/diario" element={<JournalPage />} />
          <Route path="/matutrade/reportes" element={<ReportsPage />} />
          <Route path="/matutrade/estrategias" element={<StrategiesPage />} />
          <Route path="/matutrade/academia" element={<AcademyPage />} />
          <Route path="/matutrade/academia/:slug" element={<LessonPage />} />
          <Route path="/matutrade/simulador" element={<SimulatorPage />} />
          <Route path="/matutrade/comunidad" element={<CommunityPage />} />
          <Route path="/matutrade/planes" element={<PlansPage />} />
          <Route path="/matutrade/ajustes" element={<TradeSettingsPage />} />
          <Route path="/matutrade/ayuda" element={<HelpDeskPage />} />
          <Route path="/matutrade/admin" element={<AdminDeskPage />} />
          <Route path="/matutrade/bot" element={<BotPage />} />
          <Route path="/matutrade/mesa" element={<MatuTradeHome />} />
          <Route path="/matutrade/libro" element={<MatuTradeBook />} />
          <Route path="/matutrade/conversar/:conversationId" element={<MatuTradeChat />} />
          <Route path="/matutrade/explorar" element={<MatuTradeExplore />} />
          <Route path="/matutrade/soporte" element={<Navigate to="/matutrade/ayuda" replace />} />
          <Route path="/matutrade/acerca" element={<MatuTradeAbout />} />
        </Route>
        <Route element={<MagrookLayout />}>
          <Route path="/magrook/tablero" element={<MagrookHome />} />
          <Route path="/magrook/conversar/:conversationId" element={<MagrookChat />} />
          <Route path="/magrook/explorar" element={<MagrookExplore />} />
          <Route path="/magrook/soporte" element={<MagrookSupport />} />
          <Route path="/magrook/acerca" element={<MagrookAbout />} />
          <Route path="/magrook/flujo/:flowId" element={<MagrookFlow />} />
        </Route>
        <Route path="/grok/*" element={<GrokRedirect />} />
        <Route path="/grok" element={<GrokRedirect />} />
        <Route path="/edu/validar/:code?" element={<EduVerify />} />
        <Route path="/edu" element={<EduLayout />}>
          <Route index element={<EduHome />} />
          <Route path="crear" element={<EduCreate />} />
          <Route path="rutas" element={<EduRoutesPage />} />
          <Route path="monedas" element={<EduCoins />} />
          <Route path="certificados" element={<EduCertificatesPage />} />
          <Route path="comunidad" element={<CommunityShell />}>
            <Route index element={<CommunityHome />} />
            <Route path="foro" element={<CommunityBoard />} />
            <Route path="cursos" element={<CoursesView />} />
            <Route path="retos" element={<ChallengesView />} />
            <Route path="proyectos" element={<ProjectsView />} />
            <Route path="grupos" element={<GroupsView />} />
            <Route path="grupos/unirse/:code" element={<JoinGroup />} />
            <Route path="grupos/:groupId" element={<GroupDetail />} />
            <Route path="eventos" element={<EventsView />} />
            <Route path="actividad" element={<ActivityView />} />
            <Route path="calendario" element={<CalendarView />} />
            <Route path="rachas" element={<StreaksView />} />
            <Route path="monedas" element={<CoinsRedirect />} />
            <Route path=":postId" element={<EduForumPost />} />
          </Route>
          <Route path="perfil/:userId" element={<EduProfile />} />
          <Route path="perfil" element={<EduProfile />} />
          <Route path="eventos" element={<EduEvents />} />
          <Route path="tutor" element={<Navigate to="/edu/crear" replace />} />
          <Route path="soporte" element={<EduSupport />} />
          <Route path="acerca" element={<EduAbout />} />
          <Route path="calendario" element={<EduCalendar />} />
          <Route path="cursos/:courseId" element={<EduCourse />} />
          <Route path="cursos/:courseId/certificado" element={<EduCertificate />} />
        </Route>

        <Route element={<AppLayout />}>
          <Route path="/c/:conversationId" element={<ChatPage />} />
          <Route path="/p/:projectId" element={<ChatPage />} />
          <Route
            path="/p/:projectId/c/:conversationId"
            element={<ChatPage />}
          />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/imagine" element={<ImaginePage />} />
          <Route path="/bots" element={<BotsIndexRedirect />} />
          <Route path="/bots/agentes/:botId" element={<BotDetailPage />} />
          <Route path="/bots/:tab" element={<BotsPage />} />
          <Route path="/inbox/:conversationId?" element={<InboxPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/usage" element={<UsagePage />} />
          <Route path="/soporte" element={<SupportPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/pronosticos" element={<ForecastsPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route
            path="/settings"
            element={<Navigate to="/settings/perfil" replace />}
          />
          <Route path="/settings/:tab" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </>
  );
}

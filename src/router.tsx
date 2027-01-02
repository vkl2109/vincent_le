import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  lazyRouteComponent,
} from '@tanstack/react-router';
import { Layout } from './components/Layout';
import { HomePage } from './routes/HomePage';
import { NotFoundPage } from './routes/NotFoundPage';

const rootRoute = createRootRoute({
  component: Layout,
  notFoundComponent: NotFoundPage,
  errorComponent: () => (
    <main role="alert">
      <h1>This page couldn’t load</h1>
      <button onClick={() => location.reload()}>Retry</button> <a href="/">Home</a>
    </main>
  ),
});
const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/about',
    component: lazyRouteComponent(() => import('./routes/AboutPage'), 'AboutPage'),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/portfolio',
    component: lazyRouteComponent(() => import('./routes/PortfolioPage'), 'PortfolioPage'),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/wishlist',
    component: lazyRouteComponent(() => import('./routes/WishlistPage'), 'WishlistPage'),
  }),
]);
const router = createRouter({ routeTree, scrollRestoration: true });
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
export function App() {
  return <RouterProvider router={router} />;
}

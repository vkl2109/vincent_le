import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './components/Layout'
import { HomePage } from './routes/HomePage'
import { NotFoundPage } from './routes/NotFoundPage'

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    hydrateFallbackElement: <main role="status">Loading…</main>,
    errorElement: <main role="alert">
        <h1>This page couldn’t load</h1>
        <button onClick={() => location.reload()}>Retry</button> <a href="/">Home</a>
      </main>,
    children: [
      { index: true, Component: HomePage },
      { path: 'about', lazy: async () => ({ Component: (await import('./routes/AboutPage')).AboutPage }) },
      {
        path: 'portfolio',
        lazy: async () => ({ Component: (await import('./routes/PortfolioPage')).PortfolioPage }),
      },
      { path: 'wishlist', lazy: async () => ({ Component: (await import('./routes/WishlistPage')).WishlistPage }) },
      { path: '*', Component: NotFoundPage },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}

import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './components/Layout'
import { WishlistPage } from './routes/WishlistPage'
import { HomePage } from './routes/HomePage'
import { NotFoundPage } from './routes/NotFoundPage'

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    errorElement: <NotFoundPage standalone />,
    children: [
      { index: true, Component: HomePage },
      { path: 'about', lazy: async () => ({ Component: (await import('./routes/AboutPage')).AboutPage }) },
      {
        path: 'portfolio',
        lazy: async () => ({ Component: (await import('./routes/PortfolioPage')).PortfolioPage }),
      },
      { path: 'wishlist', Component: WishlistPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}

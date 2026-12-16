import { BrowserRouter } from 'react-router-dom';
import { AuthSessionProvider } from './components/common/AuthSessionProvider';
import { AppRouter } from './routes/AppRouter';

export function App() {
  return (
    <BrowserRouter>
      <AuthSessionProvider>
        <AppRouter />
      </AuthSessionProvider>
    </BrowserRouter>
  );
}

export default App;

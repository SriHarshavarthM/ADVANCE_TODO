import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ErrorBoundary from '../common/ErrorBoundary';

const MainLayout = () => {
    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main-content">
                <ErrorBoundary>
                    <Outlet />
                </ErrorBoundary>
            </main>
        </div>
    );
};

export default MainLayout;


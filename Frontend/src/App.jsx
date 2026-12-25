import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import React, { useContext } from "react";
import Hub from "./pages/Hub";
import { HealthProvider } from "./Health";
import Navbar from "./components/Navbar";
import PredictorsPage from "./pages/PredictorsPage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import HomePage from "./pages/HomePage";
import BreastPage from "./pages/BreastPage";
import LungPage from "./pages/LungPage";
import HeartPage from "./pages/HeartPage";
import DiabetesPage from "./pages/DiabetesPage";
import { UserContext, UserContextProvider } from "./context/UserContext";

import DashboardLayout from "./pages/DashboardLayout";
import AnalyticsOverview from "./pages/AnalyticsOverview";
import HistoryTable from "./pages/HistoryTable";
import MediBotChatPage from "./pages/MediBotChatPage";
import UserProfile from "./pages/UserProfile";

const Layout = () => (
  <div>
    <Navbar />
    <Outlet />
  </div>
);

const ProtectedRoute = () => {
  const location = useLocation();
  const { userInfo, loading } = useContext(UserContext);
  if (loading) return <div>Loading...</div>;
  return userInfo ? (
    <Outlet />
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
};

function App() {
  return (
    <UserContextProvider>
      <HealthProvider>
        <Router>
          <div className="App">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/predictors" element={<PredictorsPage />} />
                <Route path="/about" element={<AboutPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route path="/predictors/heart" element={<HeartPage />} />
                  <Route path="/predictors/lung" element={<LungPage />} />
                  <Route path="/predictors/breast" element={<BreastPage />} />
                  <Route
                    path="/predictors/diabetes"
                    element={<DiabetesPage />}
                  />

                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<AnalyticsOverview />} />
                    <Route path="health" element={<Hub />} />
                    <Route path="history" element={<HistoryTable />} />
                    <Route path="chat" element={<MediBotChatPage />} />
                    <Route path="profile" element={<UserProfile />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Router>
      </HealthProvider>
    </UserContextProvider>
  );
}

export default App;

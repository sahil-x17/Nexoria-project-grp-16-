import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import AcademicForm from "./components/AcademicForm";
import AptitudeTest from "./components/AptitudeTest";
import CareerPreference from "./components/CareerPreference";
import PredictionResults from "./components/PredictionResults";
import LoadingSpinner from "./components/LoadingSpinner";
import LandingPage from "./components/LandingPage";
import PersonalInfo from "./components/PersonalInfo";
import PersonalityTest from "./components/PersonalityTest";
import PhysicalHealthTest from "./components/PhysicalHealthTest";
import BehaviouralTest from "./components/BehaviouralTest";
import CommunicationTest from "./components/CommunicationTest";
import CollegeRecommender from "./components/CollegeRecommender";
import CounsellorChat from "./components/CounsellorChat";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  return user ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  return user ? <Navigate to="/dashboard" /> : children;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/personal-info"
              element={
                <ProtectedRoute>
                  <PersonalInfo />
                </ProtectedRoute>
              }
            />
            <Route
              path="/academic-form"
              element={
                <ProtectedRoute>
                  <AcademicForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/aptitude-test"
              element={
                <ProtectedRoute>
                  <AptitudeTest />
                </ProtectedRoute>
              }
            />
            <Route
              path="/career-preference"
              element={
                <ProtectedRoute>
                  <CareerPreference />
                </ProtectedRoute>
              }
            />
            <Route
              path="/personality-test"
              element={
                <ProtectedRoute>
                  <PersonalityTest />
                </ProtectedRoute>
              }
            />
            <Route
              path="/physical-test"
              element={
                <ProtectedRoute>
                  <PhysicalHealthTest />
                </ProtectedRoute>
              }
            />
            <Route
              path="/behavioural-test"
              element={
                <ProtectedRoute>
                  <BehaviouralTest />
                </ProtectedRoute>
              }
            />
            <Route
              path="/communication-test"
              element={
                <ProtectedRoute>
                  <CommunicationTest />
                </ProtectedRoute>
              }
            />
            <Route
              path="/results"
              element={
                <ProtectedRoute>
                  <PredictionResults />
                </ProtectedRoute>
              }
            />
            <Route
              path="/colleges"
              element={
                <ProtectedRoute>
                  <CollegeRecommender />
                </ProtectedRoute>
              }
            />
            <Route
              path="/counsellor"
              element={
                <ProtectedRoute>
                  <CounsellorChat />
                </ProtectedRoute>
              }
            />
          </Routes>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "var(--surface)",
                color: "var(--text)",
                border: "1px solid var(--border)",
                fontFamily: "var(--font-body)",
                fontSize: "0.875rem",
                borderRadius: "10px",
                boxShadow: "var(--s3)",
              },
            }}
          />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

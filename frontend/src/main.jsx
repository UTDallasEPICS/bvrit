
import React from "react";
import ReactDOM from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import AuthProvider from "./AuthContext";

import App from "./App";
import Adoption from "./pages/Adoption";
import "./index.css";
import Home from "./pages/Home";
import Assistant from "./pages/Assistant";
import Auth from "./pages/Auth";
import PetRequest from "./pages/petRequest";
import Admin from "./pages/Admin";
import AdminDashboard from "./pages/AdminDashboard";
import AdoptionRequests from "./pages/AdoptionRequests";
import AddPet from "./pages/AddPet";
import AdminPets from "./pages/AdminPets";
import Profile from "./pages/Profile";
import { GoogleOAuthProvider } from '@react-oauth/google'
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "adoption",
        element: <Adoption />,
      },
      {
        path: "login",
        element: <Auth />,
      },
      {
        path: "assistant",
        element: <Assistant />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
         path: 'adopt/:petId',
         element: <PetRequest />,
      },
      {
        path: "admin",
        element: <Admin />,
        children: [
          {
            index: true,
            element: <AdminDashboard />,
          },
          {
            path: "pets",
            element: <AdminPets />,
          },
          {
            path: "pets/new",
            element: <AddPet />,
          },
          {
            path: "adoption-requests",
            element: <AdoptionRequests />,
          },
        ],
      }
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
     <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);


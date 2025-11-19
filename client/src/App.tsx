import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Projects from "@/pages/Projects";
import Inventory from "@/pages/Inventory";
import Purchasing from "@/pages/Purchasing";
import Concrete from "@/pages/Concrete";
import Fleet from "@/pages/Fleet";
import Reports from "@/pages/Reports";
import HR from "@/pages/HRNew";
import HRReport from "@/pages/HRReport";
import UserManagement from "@/pages/UserManagement";
import UserProfile from "@/pages/UserProfile";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="*">
        {() => (
          <ProtectedRoute>
            <Layout>
              <Switch>
                <Route path="/" component={Dashboard} />
                <Route path="/projects" component={Projects} />
                <Route path="/inventory" component={Inventory} />
                <Route path="/purchasing" component={Purchasing} />
                <Route path="/concrete" component={Concrete} />
                <Route path="/fleet" component={Fleet} />
                <Route path="/hr" component={HR} />
                <Route path="/hr/report" component={HRReport} />
                <Route path="/reports" component={Reports} />
                <Route path="/users" component={UserManagement} />
                <Route path="/users/:id" component={UserProfile} />
                <Route component={NotFound} />
              </Switch>
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <LanguageProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </LanguageProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

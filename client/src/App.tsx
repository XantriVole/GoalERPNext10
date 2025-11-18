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
import HR from "@/pages/HR";
import UserManagement from "@/pages/UserManagement";
import UserProfile from "@/pages/UserProfile";
import NotFound from "@/pages/not-found";
// Pointage pages
import MonthlyTimesheet from "@/pages/pointage/MonthlyTimesheet";
import PointageDashboard from "@/pages/pointage/PointageDashboard";
import PointageEntry from "@/pages/pointage/PointageEntry";
import PointageOverview from "@/pages/pointage/PointageOverview";
import PointageDetail from "@/pages/pointage/PointageDetail";
import ChantiersManagement from "@/pages/pointage/ChantiersManagement";
import PointeursManagement from "@/pages/pointage/PointeursManagement";
import DailyEntry from "@/pages/pointage/DailyEntry";
import WorkersList from "@/pages/pointage/WorkersList";
import WorkerForm from "@/pages/pointage/WorkerForm";
import MonthlyReport from "@/pages/pointage/MonthlyReport";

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
                <Route path="/reports" component={Reports} />
                <Route path="/users" component={UserManagement} />
                <Route path="/users/:id" component={UserProfile} />
                {/* Pointage routes */}
                <Route path="/hr/pointage" component={PointageDashboard} />
                <Route path="/hr/pointage/dashboard" component={PointageDashboard} />
                <Route path="/hr/pointage/timesheet" component={MonthlyTimesheet} />
                <Route path="/hr/pointage/entry" component={PointageEntry} />
                <Route path="/hr/pointage/overview" component={PointageOverview} />
                <Route path="/hr/pointage/detail/:id" component={PointageDetail} />
                <Route path="/hr/pointage/daily-entry" component={DailyEntry} />
                <Route path="/hr/pointage/chantiers" component={ChantiersManagement} />
                <Route path="/hr/pointage/pointeurs" component={PointeursManagement} />
                <Route path="/hr/pointage/workers" component={WorkersList} />
                <Route path="/hr/pointage/workers/add" component={WorkerForm} />
                <Route path="/hr/pointage/workers/edit/:id" component={WorkerForm} />
                <Route path="/hr/pointage/monthly-report" component={MonthlyReport} />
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

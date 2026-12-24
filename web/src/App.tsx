import { tr } from "./i18n";
import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { homeFor, useAuth } from "./auth/AuthContext";
import type { Role } from "./api/types";
import { Spinner } from "./ui/Components";
import { Shell } from "./ui/Shell";
import Landing from "./pages/public/Landing";
import { Login, Register, ForgotPassword, ResetPassword } from "./pages/public/Auth";
import { Solutions, SolutionPage } from "./pages/public/Solutions";
import { Privacy, Terms } from "./pages/public/Legal";
import { About, Faq, ContactPage } from "./pages/public/Info";
import NotFound, { NotFoundInApp } from "./pages/public/NotFound";
import { PageTitle } from "./ui/PageTitle";

const ClientHome = lazy(() => import("./pages/client/Projects"));
const NewProject = lazy(() => import("./pages/client/NewProject"));
const ProjectDetails = lazy(() => import("./pages/client/ProjectDetails"));
const ClientMarketing = lazy(() => import("./pages/client/Marketing"));
const ClientMeetings = lazy(() => import("./pages/client/Meetings"));
const FreelancerHome = lazy(() => import("./pages/freelancer/Overview"));
const Offers = lazy(() => import("./pages/freelancer/Offers"));
const MyTasks = lazy(() => import("./pages/freelancer/Tasks"));
const TaskView = lazy(() => import("./pages/freelancer/TaskView"));
const Earnings = lazy(() => import("./pages/freelancer/Earnings"));
const FreelancerProfile = lazy(() => import("./pages/freelancer/Profile"));
const SkillTestPage = lazy(() => import("./pages/freelancer/SkillTest"));
const FreelancerPortfolio = lazy(() => import("./pages/freelancer/Portfolio"));
const AdminTracks = lazy(() => import("./pages/admin/Tracks"));
const AdminHome = lazy(() => import("./pages/admin/Overview"));
const AdminProjects = lazy(() => import("./pages/admin/Projects"));
const AdminTasks = lazy(() => import("./pages/admin/Tasks"));
const AdminTaskView = lazy(() => import("./pages/admin/TaskView"));
const AdminReviews = lazy(() => import("./pages/admin/Reviews"));
const AdminMeetings = lazy(() => import("./pages/admin/Meetings"));
const AdminFreelancers = lazy(() => import("./pages/admin/Freelancers"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminBlocks = lazy(() => import("./pages/admin/Blocks"));
const AdminActivity = lazy(() => import("./pages/admin/Activity"));
const AdminServices = lazy(() => import("./pages/admin/Services"));
const AdminSolutions = lazy(() => import("./pages/admin/Solutions"));
const AdminMarketing = lazy(() => import("./pages/admin/Marketing"));
const Support = lazy(() => import("./pages/shared/Support"));
const Ticket = lazy(() => import("./pages/shared/Ticket"));
const Notifications = lazy(() => import("./pages/shared/Notifications"));
const Account = lazy(() => import("./pages/shared/Account"));

export function Guard({ role, children }: { role?: Role; children: ReactNode }) {
  const { user, role: mine, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Spinner />;
  if (!user || !mine) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (role && mine !== role) return <Navigate to={homeFor(mine)} replace />;
  return <>{children}</>;
}

function AppIndex() {
  const { role } = useAuth();
  return <Navigate to={homeFor(role)} replace />;
}

export default function App() {
  return (
    <>
      <PageTitle />
      <a href="#main" className="sr-only">{tr("Skip to content")}</a>
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/solutions/:slug" element={<SolutionPage />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/app" element={<Guard><Shell /></Guard>}>
            <Route index element={<AppIndex />} />
            <Route path="client" element={<Guard role="Client"><ClientHome /></Guard>} />
            <Route path="client/new" element={<Guard role="Client"><NewProject /></Guard>} />
            <Route path="client/projects/:id" element={<Guard role="Client"><ProjectDetails /></Guard>} />
            <Route path="client/marketing" element={<Guard role="Client"><ClientMarketing /></Guard>} />
            <Route path="client/meetings" element={<Guard role="Client"><ClientMeetings /></Guard>} />
            <Route path="freelancer" element={<Guard role="Freelancer"><FreelancerHome /></Guard>} />
            <Route path="freelancer/offers" element={<Guard role="Freelancer"><Offers /></Guard>} />
            <Route path="freelancer/tasks" element={<Guard role="Freelancer"><MyTasks /></Guard>} />
            <Route path="freelancer/tasks/:id" element={<Guard role="Freelancer"><TaskView /></Guard>} />
            <Route path="freelancer/earnings" element={<Guard role="Freelancer"><Earnings /></Guard>} />
            <Route path="freelancer/profile" element={<Guard role="Freelancer"><FreelancerProfile /></Guard>} />
            <Route path="freelancer/skills-test" element={<Guard role="Freelancer"><SkillTestPage /></Guard>} />
            <Route path="freelancer/portfolio" element={<Guard role="Freelancer"><FreelancerPortfolio /></Guard>} />
            <Route path="admin/tracks" element={<Guard role="Admin"><AdminTracks /></Guard>} />
            <Route path="admin" element={<Guard role="Admin"><AdminHome /></Guard>} />
            <Route path="admin/projects" element={<Guard role="Admin"><AdminProjects /></Guard>} />
            <Route path="admin/tasks" element={<Guard role="Admin"><AdminTasks /></Guard>} />
            <Route path="admin/tasks/:id" element={<Guard role="Admin"><AdminTaskView /></Guard>} />
            <Route path="admin/submissions" element={<Guard role="Admin"><AdminReviews /></Guard>} />
            <Route path="admin/meetings" element={<Guard role="Admin"><AdminMeetings /></Guard>} />
            <Route path="admin/freelancers" element={<Guard role="Admin"><AdminFreelancers /></Guard>} />
            <Route path="admin/users" element={<Guard role="Admin"><AdminUsers /></Guard>} />
            <Route path="admin/blocks" element={<Guard role="Admin"><AdminBlocks /></Guard>} />
            <Route path="admin/activity" element={<Guard role="Admin"><AdminActivity /></Guard>} />
            <Route path="admin/services" element={<Guard role="Admin"><AdminServices /></Guard>} />
            <Route path="admin/solutions" element={<Guard role="Admin"><AdminSolutions /></Guard>} />
            <Route path="admin/marketing" element={<Guard role="Admin"><AdminMarketing /></Guard>} />
            <Route path="support" element={<Support />} />
            <Route path="support/:id" element={<Ticket />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="account" element={<Account />} />
            <Route path="*" element={<NotFoundInApp />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

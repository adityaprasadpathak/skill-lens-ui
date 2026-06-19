import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Layouts
import AppLayout from '../components/layout/AppLayout';

// Shared / Public Pages
import LandingPage from '../pages/shared/LandingPage';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

// Student Pages
import Dashboard from '../pages/student/Dashboard';
import StudentAssessments from '../pages/student/StudentAssessments';
import AssessmentStart from '../pages/student/AssessmentStart';
import AssessmentScreen from '../pages/student/AssessmentScreen';
import Results from '../pages/student/Results';
import Practice from '../pages/student/Practice';

// Org Pages
import QuestionBank from '../pages/org/QuestionBank';
import AssessmentManagement from '../pages/org/AssessmentManagement';
import InstructorManagement from '../pages/org/InstructorManagement';
import OrgDashboard from '../pages/org/OrgDashboard';

// Admin Pages
import ManageOrganizations from '../pages/admin/Organizations';
import ManageUsers from '../pages/admin/Users';
import SystemAnalytics from '../pages/admin/SystemAnalytics';
import AuditLogs from '../pages/admin/AuditLogs';
import ConfigManagement from '../pages/admin/ConfigManagement';

// Shared Authenticated
import QuestionApproval from '../pages/shared/QuestionApproval';

// Instructor Pages
import InstructorDashboard from '../pages/instructor/InstructorDashboard';
import InstructorAssessments from '../pages/instructor/InstructorAssessments';
import InstructorAssessmentDetails from '../pages/instructor/InstructorAssessmentDetails';
import InstructorStudents from '../pages/instructor/InstructorStudents';

// Placeholders for Pages
const Placeholder = ({ title }: { title: string }) => (
  <div style={{ padding: '2rem', textAlign: 'center' }}>
    <h1>{title}</h1>
    <p>Component is under construction.</p>
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/unauthorized',
    element: <Placeholder title="Unauthorized Access" />,
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: '',
        element: <ProtectedRoute />,
        children: [
          {
            path: 'student',
            element: <ProtectedRoute allowedRoles={['STUDENT']} />,
            children: [
              { path: 'dashboard', element: <Dashboard /> },
              { path: 'practice', element: <Practice /> },
              { path: 'results', element: <Results /> },
              { path: 'assessments', element: <StudentAssessments /> },
              { path: 'assessments/:id/start', element: <AssessmentStart /> },
              { path: 'assessments/:id/attempt/:attemptId', element: <AssessmentScreen /> },
            ],
          },
          {
            path: 'instructor',
            element: <ProtectedRoute allowedRoles={['INSTRUCTOR']} />,
            children: [
              { path: 'dashboard', element: <InstructorDashboard /> },
              { path: 'students', element: <InstructorStudents /> },
              { path: 'assessments', element: <InstructorAssessments /> },
              { path: 'assessments/:id', element: <InstructorAssessmentDetails /> },
            ],
          },
          {
            path: 'org',
            element: <ProtectedRoute allowedRoles={['ORG_ADMIN']} />,
            children: [
              { path: 'dashboard', element: <OrgDashboard /> },
              { path: 'assessments', element: <AssessmentManagement /> },
              { path: 'questions', element: <QuestionBank /> },
              { path: 'instructors', element: <InstructorManagement /> },
            ],
          },
          {
            path: 'admin',
            element: <ProtectedRoute allowedRoles={['SUPER_ADMIN']} />,
            children: [
              { path: 'organizations', element: <ManageOrganizations /> },
              { path: 'users', element: <ManageUsers /> },
              { path: 'assessments', element: <InstructorAssessments /> },
              { path: 'assessments/:id', element: <InstructorAssessmentDetails /> },
              { path: 'questions/approval', element: <QuestionApproval /> },
              { path: 'config', element: <ConfigManagement /> },
              { path: 'analytics', element: <SystemAnalytics /> },
              { path: 'audit-logs', element: <AuditLogs /> },
            ],
          },
        ],
      },
    ],
  },
]);

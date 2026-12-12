
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Experiments from './pages/Experiments';
import Datasets from './pages/Datasets';
import EvaluationRuns from './pages/EvaluationRuns';
import RegressionReports from './pages/RegressionReports';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/experiments" element={<Experiments />} />
          <Route path="/datasets" element={<Datasets />} />
          <Route path="/evaluation-runs" element={<EvaluationRuns />} />
          <Route path="/regression-reports" element={<RegressionReports />}/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
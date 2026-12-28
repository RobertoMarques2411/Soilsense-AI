import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { RouteGuard } from '@/app/router/RouteGuard'
import { AppLayout } from '@/app/layouts/AppLayout'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { OnboardingPage } from '@/pages/OnboardingPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { GardensPage } from '@/pages/GardensPage'
import { GardenFormPage } from '@/pages/GardenFormPage'
import { GardenDetailPage } from '@/pages/GardenDetailPage'
import { SoilAnalysisListPage } from '@/pages/SoilAnalysisListPage'
import { SoilAnalysisWizardPage } from '@/pages/SoilAnalysisWizardPage'
import { SoilAnalysisResultPage } from '@/pages/SoilAnalysisResultPage'
import { DiagnosisListPage } from '@/pages/DiagnosisListPage'
import { DiagnosisNewPage } from '@/pages/DiagnosisNewPage'
import { DiagnosisResultPage } from '@/pages/DiagnosisResultPage'
import { CropsPage } from '@/pages/CropsPage'
import { CropDetailPage } from '@/pages/CropDetailPage'
import { ActionPlansPage } from '@/pages/ActionPlansPage'
import { ActionPlanDetailPage } from '@/pages/ActionPlanDetailPage'
import { AssistantPage } from '@/pages/AssistantPage'
import { LearningCenterPage } from '@/pages/LearningCenterPage'
import { ArticleDetailPage } from '@/pages/ArticleDetailPage'
import { HistoryPage } from '@/pages/HistoryPage'
import { TransparencyPage } from '@/pages/TransparencyPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { HelpPage } from '@/pages/HelpPage'
import { AboutPage } from '@/pages/AboutPage'
import { PrivacyPage } from '@/pages/PrivacyPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Protected application routes (recognizes valid Demo Session) */}
        <Route element={<RouteGuard />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/gardens" element={<GardensPage />} />
            <Route path="/gardens/new" element={<GardenFormPage />} />
            <Route path="/gardens/:gardenId" element={<GardenDetailPage />} />
            <Route path="/gardens/:gardenId/edit" element={<GardenFormPage />} />

            <Route path="/soil-analysis" element={<SoilAnalysisListPage />} />
            <Route path="/soil-analysis/new" element={<SoilAnalysisWizardPage />} />
            <Route path="/soil-analysis/:analysisId" element={<SoilAnalysisResultPage />} />

            <Route path="/diagnosis" element={<DiagnosisListPage />} />
            <Route path="/diagnosis/new" element={<DiagnosisNewPage />} />
            <Route path="/diagnosis/:diagnosisId" element={<DiagnosisResultPage />} />

            <Route path="/crops" element={<CropsPage />} />
            <Route path="/crops/:cropId" element={<CropDetailPage />} />

            <Route path="/action-plans" element={<ActionPlansPage />} />
            <Route path="/action-plans/:planId" element={<ActionPlanDetailPage />} />

            <Route path="/assistant" element={<AssistantPage />} />

            <Route path="/learn" element={<LearningCenterPage />} />
            <Route path="/learn/:articleSlug" element={<ArticleDetailPage />} />

            <Route path="/history" element={<HistoryPage />} />
            <Route path="/transparency" element={<TransparencyPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/help" element={<HelpPage />} />
          </Route>
        </Route>

        {/* Not found */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

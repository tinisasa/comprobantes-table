import { ComprobantesTable } from './components/ComprobantesTable'
import { AppNavbar } from './components/AppNavbar'
import { PageHeader } from './components/PageHeader'
import { TooltipProvider } from './components/ui/tooltip'

function App() {
  return (
    <TooltipProvider delayDuration={400}>
      <div className="flex flex-col h-screen overflow-hidden bg-gray-50">
        <AppNavbar />
        <PageHeader />
        <div className="flex-1 min-h-0">
          <ComprobantesTable />
        </div>
      </div>
    </TooltipProvider>
  )
}

export default App

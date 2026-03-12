import { ComprobantesTable } from './components/ComprobantesTable'
import { TooltipProvider } from './components/ui/tooltip'

function App() {
  return (
    <TooltipProvider delayDuration={400}>
      <ComprobantesTable />
    </TooltipProvider>
  )
}

export default App

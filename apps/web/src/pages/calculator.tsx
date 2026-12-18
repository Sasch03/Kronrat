import { ComingSoon } from "@/components/coming-soon"
import { getTool } from "@/tools"

export function Calculator() {
  return <ComingSoon tool={getTool("/rechner")} />
}

export default Calculator

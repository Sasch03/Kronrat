import { ComingSoon } from "@/components/coming-soon"
import { getTool } from "@/tools"

export function Simulator() {
  return <ComingSoon tool={getTool("/simulator")} />
}

export default Simulator

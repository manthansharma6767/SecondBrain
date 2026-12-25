// import { Share } from "node:stream/iter"
import { Button } from "./components/ui/Button"
import { PlusIcon } from "./icons/PlusIcon"
import { ShareIcon } from "./icons/ShareIcon"
// import { Card } from "./cards/Card"
import { Card } from "./cards/Card"

function App() {

  return (
    <div>
      <div className="flex gap-4 justify-end">
        <Button variant="primary" size="md" text="Add content" onClick={() => { }} startIcon={<PlusIcon />} />
        <Button variant="secondary" size="md" text="share brain" onClick={() => { }} startIcon={<ShareIcon />} />
      </div>
      <div className="flex gap-4">
        <Card title="first tweet" link="https://x.com/SinghCod3r/status/2136493385213182250" type="X" />
        <Card title="first video" link="https://www.youtube.com/watch?v=wcudhZorXmo" type="youtube" />
      </div>
    </div>
  )
}

export default App

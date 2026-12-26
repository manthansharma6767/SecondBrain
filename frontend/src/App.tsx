import { BrowserRouter, Route, Routes } from "react-router-dom"
import { DashBoard } from "./components/DashBoard"
import { SharedBrain } from "./pages/SharedBrain"
import { SignIn } from "./pages/SignIn"
import { SignUp } from "./pages/SignUp"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashBoard />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/brain/:shareLink" element={<SharedBrain />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

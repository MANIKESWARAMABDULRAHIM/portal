import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import Ambient3DBackdrop from "../components/common/Ambient3DBackdrop";

export default function PublicLayout() {
  return (
    <>
      <Ambient3DBackdrop />
      <Navbar />
      <main style={{ flex: 1, position: "relative", zIndex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import UserNavigation from "./userNavigation";
import Link from "next/link";
import Image from "next/image";
import logo from "../../public/SystemismLogoZoom.jpg";

export default function UserHeader() {
  
  const [ menuOpen, setMenuOpen ] = useState(false);
  
  const pathname = usePathname();
  
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  
  useEffect(() => {
    if (!menuOpen) return undefined;
    
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    
    window.addEventListener("keydown", handleKeyDown);
    
    return () => window.removeEventListener("keydown", handleKeyDown);
    
  }, [menuOpen]);
  
  return (
    
    <div className="UserHeader">
      
      <div className="UserHeader__Bar">
        
        <Link href="/dashboard" className="UserHeader__Brand">
          <Image src={logo} alt="Company Logo" height={60} width={100} style={{ border: "1px solid #F9F9E1" }} />
        </Link>
        
        <div className="UserHeader__DesktopNav">
          <UserNavigation />
        </div>  
          
        <button type="button" onClick={() => setMenuOpen((isOpen) => !isOpen)} className="UserHeader__MenuButton" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="Site-Mobile-Navigation">
          <span className={`UserHeader__MenuIcon${menuOpen ? "Is-Open" : ""}`} aria-hidden="True">
            <span />
            <span />
            <span />
          </span>
        </button>

      </div> 
     
      <div id="Site-Mobile-Navigation" className={`SiteHeader__MobilePanel${menuOpen ? "Is-Open" : ""}`} aria-hidden={!menuOpen} >
        <UserNavigation />
      </div>
      
       {menuOpen && (
        <button type="button" onClick={() => setMenuOpen(false)} className="SiteHeader__Backdrop" aria-label="Close navigation menu" />
      )}
      
    </div>
  );
}

"use client";

import { useEffect, useState, useMemo } from "react";
import Link from 'next/link';
import Image from "next/image";
import { useRouter, redirect } from "next/navigation";
import { useAuth } from "@/app/lib/authContext";
import { UpdateProfile } from "@/app/lib/firestore";
import WalletGateway from "@/app/components/walletGateway";

const personalShortcuts = [
  {
    title: "Investments",
    description: "Browse opportunities and keep track of your investment journey.",
    href: "/investments",
    action: "View investments",
    mark: "↗"
  },
  {
    title: "Marketplace",
    description: "Explore products and services from the Systemism community.",
    href: "/market",
    action: "Explore marketplace",
    mark: "▦"
  },
  {
    title: "Programs",
    description: "Find learning opportunities and manage your enrolments.",
    href: "/programs",
    action: "View programs",
    mark: "▤"
  },
  {
    title: "Directory map",
    description: "Discover businesses and services around you.",
    href: "/map",
    action: "Open directory",
    mark: "⌖"
  }
];

const businessShortcuts = [
  {
    title: "Enterprises",
    description: "Add an enterprise and keep its verification details organised.",
    href: "/enterprise",
    action: "Manage enterprises",
    mark: "▣"
  },
  {
    title: "Funding",
    description: "Review funding activity and explore available pathways.",
    href: "/funds",
    action: "View funding",
    mark: "↗"
  },
  {
    title: "Inventory",
    description: "Manage products and prepare them for the marketplace.",
    href: "/inventory",
    action: "Manage inventory",
    mark: "▦"
  },
  {
    title: "Business hub",
    description: "Continue building your business with useful tools and tasks.",
    href: "/hub",
    action: "Open business hub",
    mark: "◈"
  },
  {
    title: "Listings",
    description: "Manage your business listings and their review status.",
    href: "/listings",
    action: "Manage listings",
    mark: "▤"
  }
];

export default function Dashboard() {
  
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [ walletSaving, setWalletSaving ] = useState(false);
  const [ walletError, setWalletError ] = useState("");
  
  useEffect(() => {

    if (!loading && !user) {
      router.replace("/login");
    }
  
  }, [user, loading, router]);

  const shortcuts = useMemo(() => profile?.type === "Business" ? businessShortcuts : personalShortcuts, [profile?.type]);
  
  if (loading || !user) {
    return <div>Loading...</div>
  }
  
  const greetingName = profile?.name?.trim() || user.displayName || user.email || "there";
  const walletActivated = profile?.walletActivated === true;
  
  async function activateWallet() {
    if (!profile?.id || walletSaving) return;
    
    setWalletError("");
    setWalletSaving(true);
    
    try {
      
      await UpdateProfile({walletActivated:true}, profile.id);
      
      router.refresh();
      
    } catch (error) {
      
      console.error("Wallet activation update failed", error);
      setWalletError("We couldn’t update your wallet status. Please try again.");
      
    } finally {
      
      setWalletSaving(false);
      
    }}

  return ( 
    <div className="DashboardPage">
      
      <div className="DashboardPage__Container">
        
        <div className="DashboardWelcome" aria-labelledby="Dashboard-Title">
          <div>
            <p className="DashboardEyebrow">Your Systemism account</p>
            <h1 id="Dashboard-Title">Welcome</h1>
            <p className="DashboardWelcome__Summary">Heres a clear starting point for your journey.</p>
          </div>
            
          <div className="DashboardWelcome__Profile"><span className="DashboardProfileBadge">Member</span><Link href="/profile/settings">Account settings <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        
        { !profile ? 
        <div className="DashboardSetup">
          <div>
            <h2>Finish setting up your profile</h2>
            <p>Your account is signed in, but profile details could not be found.</p>
            <Link className="DashboardButton DashboardButton—Primary" href="/profile/settings">Open account settings</Link>
          </div>
        </div> : 
        <>
          <div className={ `WalletStatus${walletActivated ? "Is-Active" : "" }` } aria-labelledby="Wallet-Title">
            <div className="WalletStatus__Copy">
              <span className="WalletStatus__Icon" aria-hidden="True">{ walletActivated ? "✓" : "◌" }</span>
              <div>
                <p className="DashboardEyebrow">Account access</p>
                <h2 id="wallet-title">{ walletActivated ? "Your wallet is active" : "Activate your wallet" }</h2>
                <p>{ walletActivated ? "Your wallet status is active. Continue exploring the tools available to your account." : "Activate your wallet to enable account features that depend on it." }</p>
                { walletError && 
                <p className="WalletStatus__error" role="alert">{ walletError }</p>}
              </div>
            
              { !walletActivated && 
              <button className="dashboardButton dashboardButton—primary" disabled={ walletSaving || !profile?.id } onClick={ activateWallet } type="button">{ walletSaving ? "Activating…" : "Activate wallet" }</button> }
            </div>
          </div>
        
          <div className="DashboardSection" aria-labelledby="Shortcuts-Title">
            <div className="DashboardSection__Heading">
              <div>
                <p className="DashboardEyebrow">Your workspace</p>
                <h2 id="Shortcuts-Title">Pick up where you want to go</h2>
              </div>
              <span>{shortcuts.length} areas</span>
            </div>
            <div className="DashboardCards">
              {shortcuts.map((item)=>
              <div className="DashboardCard" key={item.href}>
                <span className="DashboardCard__Mark" aria-hidden="True">{item.mark}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <Link href={item.href}>{item.action} <span aria-hidden="true">→</span></Link>
              </div>
              )}
            </div>
          </div>
          
          <div className="DashboardAccountStrip" aria-label="Account summary">
            <div>
              <span className="DashboardAccountStrip__Label">Signed in as</span>
              <strong>{ user.email || "Verified account" }</strong>
            </div>
            <div>
              <span className="DashboardAccountStrip__Label">Profile</span>
              <strong>Member</strong>
            </div>
            <Link href="/profile/settings">Review account details <span aria-hidden="True">↗</span></Link>
          </div>
        </>} 
        
      </div>
      
      <div className="Account_Overview">
        
        <h1>Hello,</h1>
        
        {!walletActivated ? <div><p>To interact with the features please activate your wallet.</p><div><button className="HomeButton HomeButton--Primary">Activate Wallet</button></div></div> : <WalletGateway />}
        
      </div>
      
      <div>
        
        <div className="Feature_Disabled">
          
          <div className="ComingSoon">
            <p style={{ color: "white", fontWeight: "bold" }}>Coming soon...</p>
          </div>
          
          <Link href="/investments/catalogue" className="HomeButton HomeButton--Secondary">Browse</Link>
          
          <div>
            <h3>Investments: Portfolio</h3>
          </div>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>You have not added investments into your potfolio.</p>
        
        </div>
        
        <div className="Feature_Disabled">
          
          <h3>Marketplace: Promotions</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>Promotions are not available in this area.</p>
          
        </div>
        
        <div className="Feature_Disabled">
          
          <Link href="/programs/browse" className="HomeButton HomeButton--Secondary">Browse</Link>
          
          <h3>Programs: Enrolled</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>You are not enrolled in a program.</p>
        
        </div>
        
        <div className="Feature_Disabled">
          
          <h3>Map: Trending</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>Nothing is trending in your area.</p>
          
        </div>
        
      </div>
      
      <div>
        
        <div className="Feature_Disabled">
          
          <div className="ComingSoon">
            <p style={{ color: "white", fontWeight: "bold" }}>Coming soon...</p>
          </div>
          
          <Link href="/funds/request" className="HomeButton HomeButton--Secondary">Request</Link>
          
          <h3>Funds: Active</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>Request funding for your business.</p>
        
        </div>
      
        <div className="Feature_Disabled">
          
          <Link href="/inventory/add" className="HomeButton HomeButton--Secondary">Add</Link>
          
          <h3>Inventory: Latest Statistics</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>Add inventory to the marketplace.</p>
        
        </div>
      
        <div className="Feature_Disabled">
          
          <Link href="/enterprise/add" className="HomeButton HomeButton--Secondary">Add</Link>
          
          <h3>Enterprises: Verified</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>Add your enterprise for verification.</p>
        
        </div>
        
        <div className="Feature_Disabled">
          
          <h3>Hub: Tasks</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>Start your entrepreneurship journey.</p>
          
        </div>
        
        <div className="Feature_Disabled">
          
          <Link href="/listing/add" className="HomeButton HomeButton--Secondary">List</Link>
          
          <h3>Listings: Approved</h3>
          
          <hr className="HomeInvestmentCard__Divider" />
          
          <p>Submit a listing for approval.</p>
          
        </div>
    
      </div>
      
    </div>
  );
}

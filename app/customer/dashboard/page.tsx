"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/navbar";
import { useAuth } from "@/contexts/AuthContext";

type UserProfile = {
  userId: string;
  name: string;
  email: string;
  contactNumber?: string;
  address?: string;
  role: string;
  createdAt?: number;
};

// Add some icons (using Heroicons CDN or similar for demo)
const icons = {
  profile: (
    <span className="mr-3">
      <svg width="20" height="20" fill="none" stroke="currentColor"><circle cx="10" cy="7" r="4"/><path d="M2 18c0-3.5 3.5-6 8-6s8 2.5 8 6"/></svg>
    </span>
  ),
  orders: (
    <span className="mr-3">
      <svg width="20" height="20" fill="none" stroke="currentColor"><rect x="3" y="7" width="14" height="10" rx="2"/><path d="M16 3v4M8 3v4"/></svg>
    </span>
  ),
  payments: (
    <span className="mr-3">
      <svg width="20" height="20" fill="none" stroke="currentColor"><rect x="2" y="5" width="16" height="10" rx="2"/><path d="M2 9h16"/></svg>
    </span>
  ),
  support: (
    <span className="mr-3">
      <svg width="20" height="20" fill="none" stroke="currentColor"><path d="M18 10c0 3.866-3.582 7-8 7a8.96 8.96 0 0 1-4-.93L2 18l1.93-4A8.96 8.96 0 0 1 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7z"/></svg>
    </span>
  ),
  placeOrder: (
    <span className="mr-3">
      <svg width="20" height="20" fill="none" stroke="currentColor"><path d="M4 4h12v12H4z"/><path d="M8 8h4v4H8z"/></svg>
    </span>
  ),
};

export default function CustomerDashboard() {
  const [activeTab, setActiveTab] = useState<
    "profile" | "orders" | "payments" | "support" | "placeOrder"
  >("placeOrder");
  const [messages, setMessages] = useState([
    { from: "support", text: "Hi! How can we help you today?" },
  ]);
  const [newMsg, setNewMsg] = useState("");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    contactNumber: "",
    address: "",
    password: ""
  });
  
  const { user } = useAuth();

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user?.userId) return;
      
      setLoading(true);
      try {
        const token = localStorage.getItem("laundrifyToken");
        const response = await fetch(`http://localhost:8080/api/user/${user.userId}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log(data);
          setUserProfile(data);
          setProfileForm({
            name: data.name || "",
            email: data.email || "",
            contactNumber: data.contactNumber || "",
            address: data.address || "",
            password: ""
          });
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user?.userId]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.userId) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("laundrifyToken");
      const response = await fetch(`http://localhost:8080/api/user/${user.userId}`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profileForm.name,
          email: profileForm.email,
          contactNumber: profileForm.contactNumber,
          address: profileForm.address,
          ...(profileForm.password && { password: profileForm.password })
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
        alert("Profile updated successfully!");
        setProfileForm(prev => ({ ...prev, password: "" }));
      } else {
        alert("Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Error updating profile");
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (newMsg.trim()) {
      setMessages([...messages, { from: "me", text: newMsg }]);
      setNewMsg("");
    }
  };

  return (
    <>
      <Navbar />
      <div className="flex min-h-screen bg-gradient-to-br from-[#B1CBC9] via-[#FEFEFE] to-[#B1CBC9] pt-20">
        {/* Sidebar */}
        <aside className="w-64 bg-[#FEFEFE]/50 backdrop-blur-sm p-6 border-r border-[#0F2D20]/10 shadow-lg">
          <h2 className="text-2xl font-bold mb-6 text-[#0F2D20]">Customer Dashboard</h2>
          <nav className="flex flex-col space-y-2">
            <button
              onClick={() => setActiveTab("placeOrder")}
              className={`w-full flex items-center text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                activeTab === "placeOrder"
                  ? "bg-[#0F2D20] text-white shadow-md"
                  : "text-[#0F2D20] hover:bg-[#FEFEFE]/60"
              }`}
            >
              {icons.placeOrder} Place Order
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                activeTab === "profile"
                  ? "bg-[#0F2D20] text-white shadow-md"
                  : "text-[#0F2D20] hover:bg-[#FEFEFE]/60"
              }`}
            >
              {icons.profile} Profile
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full flex items-center text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                activeTab === "orders"
                  ? "bg-[#0F2D20] text-white shadow-md"
                  : "text-[#0F2D20] hover:bg-[#FEFEFE]/60"
              }`}
            >
              {icons.orders} My Orders
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`w-full flex items-center text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                activeTab === "payments"
                  ? "bg-[#0F2D20] text-white shadow-md"
                  : "text-[#0F2D20] hover:bg-[#FEFEFE]/60"
              }`}
            >
              {icons.payments} Payments
            </button>
            <button
              onClick={() => setActiveTab("support")}
              className={`w-full flex items-center text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                activeTab === "support"
                  ? "bg-[#0F2D20] text-white shadow-md"
                  : "text-[#0F2D20] hover:bg-[#FEFEFE]/60"
              }`}
            >
              {icons.support} Support
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {/* Profile */}
          {activeTab === "profile" && (
            <div className="bg-[#FEFEFE]/40 backdrop-blur-sm p-8 rounded-xl shadow-lg max-w-3xl">
              <h3 className="text-3xl font-bold mb-6 text-[#0F2D20]">
                Profile
              </h3>
              {loading && !userProfile ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F2D20] mx-auto"></div>
                  <p className="mt-4 text-[#0F2D20]/60">Loading profile...</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center mb-8">
                    <div className="w-20 h-20 rounded-full bg-[#0F2D20] text-white flex items-center justify-center text-2xl font-bold mr-6 border-4 border-[#0F2D20]/20">
                      {userProfile?.name?.charAt(0).toUpperCase() || user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="font-semibold text-lg text-[#0F2D20]">{userProfile?.name || user?.name}</p>
                      <p className="text-[#0F2D20]/60">{userProfile?.email || user?.email}</p>
                      {userProfile?.createdAt && (
                        <p className="text-sm text-[#0F2D20]/50 mt-1">
                          Member since {new Date(userProfile.createdAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-semibold mb-2 text-[#0F2D20]">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        placeholder="John Doe"
                        className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-2 text-[#0F2D20]">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={profileForm.email}
                        onChange={handleProfileChange}
                        placeholder="john@example.com"
                        className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-2 text-[#0F2D20]">
                        Contact Number
                      </label>
                      <input
                        type="tel"
                        name="contactNumber"
                        value={profileForm.contactNumber}
                        onChange={handleProfileChange}
                        placeholder="+94 77 123 4567"
                        className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-semibold mb-2 text-[#0F2D20]">
                        Address
                      </label>
                      <textarea
                        name="address"
                        value={profileForm.address}
                        onChange={handleProfileChange}
                        placeholder="123 Main Street, Colombo"
                        rows={3}
                        className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-2 text-[#0F2D20]">
                        New Password (leave blank to keep current)
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={profileForm.password}
                        onChange={handleProfileChange}
                        placeholder="••••••••"
                        className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                      />
                    </div>
                  </form>
                  <button
                    onClick={handleProfileUpdate}
                    disabled={loading}
                    className="mt-8 bg-[#0F2D20] text-white px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Updating..." : "Update Profile"}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Orders */}
          {activeTab === "orders" && (
            <div className="bg-[#FEFEFE]/40 backdrop-blur-sm p-8 rounded-xl shadow-lg">
              <h3 className="text-3xl font-bold mb-6 text-[#0F2D20]">
                Orders
              </h3>
              <p className="mb-6 text-[#0F2D20]/80">
                View and manage your orders.
              </p>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white/60 rounded-lg">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-left text-[#0F2D20]">Order #</th>
                      <th className="px-4 py-2 text-left text-[#0F2D20]">Status</th>
                      <th className="px-4 py-2 text-left text-[#0F2D20]">Date</th>
                      <th className="px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">1234</td>
                      <td className="px-4 py-2">Picked Up</td>
                      <td className="px-4 py-2">2024-06-01</td>
                      <td className="px-4 py-2">
                        <button className="bg-[#0F2D20] text-white px-4 py-1 rounded hover:opacity-90">
                          Repeat
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">1233</td>
                      <td className="px-4 py-2">Completed</td>
                      <td className="px-4 py-2">2024-05-28</td>
                      <td className="px-4 py-2">
                        <button className="bg-[#0F2D20] text-white px-4 py-1 rounded hover:opacity-90">
                          Repeat
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payments */}
          {activeTab === "payments" && (
            <div className="bg-[#FEFEFE]/40 backdrop-blur-sm p-8 rounded-xl shadow-lg">
              <h3 className="text-3xl font-bold mb-6 text-[#0F2D20]">
                Payments
              </h3>
              <div className="mb-6 flex flex-col md:flex-row md:items-center md:space-x-8">
                <div className="mb-4 md:mb-0">
                  <p className="text-[#0F2D20]/80">Total Due</p>
                  <p className="text-2xl font-bold text-[#0F2D20]">LKR 1,500</p>
                </div>
                <div>
                  <p className="text-[#0F2D20]/80">Last Payment</p>
                  <p className="text-lg text-[#0F2D20]">LKR 1,200 (2024-05-28)</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white/60 rounded-lg">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-left text-[#0F2D20]">Order #</th>
                      <th className="px-4 py-2 text-left text-[#0F2D20]">Amount</th>
                      <th className="px-4 py-2 text-left text-[#0F2D20]">Status</th>
                      <th className="px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">1234</td>
                      <td className="px-4 py-2">LKR 1,500</td>
                      <td className="px-4 py-2">Pending</td>
                      <td className="px-4 py-2">
                        <button className="bg-[#0F2D20] text-white px-4 py-1 rounded hover:opacity-90">
                          Pay Now
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">1233</td>
                      <td className="px-4 py-2">LKR 1,200</td>
                      <td className="px-4 py-2">Completed</td>
                      <td className="px-4 py-2">
                        <button
                          disabled
                          className="bg-[#0F2D20]/50 text-white px-4 py-1 rounded cursor-not-allowed"
                        >
                          Paid
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Support */}
          {activeTab === "support" && (
            <div className="bg-[#FEFEFE]/40 backdrop-blur-sm p-8 rounded-xl shadow-lg max-w-3xl">
              <h3 className="text-3xl font-bold mb-6 text-[#0F2D20]">
                Support
              </h3>
              <div className="mb-4 h-48 overflow-y-auto bg-white/60 rounded-lg p-4 flex flex-col gap-2">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.from === "me" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <span
                      className={`px-4 py-2 rounded-lg ${
                        msg.from === "me"
                          ? "bg-[#0F2D20] text-white"
                          : "bg-[#B1CCC9] text-[#0F2D20]"
                      }`}
                    >
                      {msg.text}
                    </span>
                  </div>
                ))}
              </div>
              <form
                className="flex gap-2"
                onSubmit={e => {
                  e.preventDefault();
                  if (newMsg.trim()) {
                    setMessages([...messages, { from: "me", text: newMsg }]);
                    setNewMsg("");
                  }
                }}
              >
                <input
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  className="flex-1 bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20]"
                  placeholder="Type your message..."
                />
                <button
                  type="submit"
                  className="bg-[#0F2D20] text-white px-6 py-2 rounded-lg hover:opacity-90 font-semibold shadow-md"
                >
                  Send
                </button>
              </form>
            </div>
          )}

          {/* Place Order */}
          {activeTab === "placeOrder" && (
            <div className="bg-[#FEFEFE]/40 backdrop-blur-sm p-8 rounded-xl shadow-lg max-w-3xl">
              <h3 className="text-3xl font-bold mb-6 text-[#0F2D20]">
                Place Order
              </h3>
              {/* Progress bar */}
              <div className="flex items-center mb-8">
                <div className="flex-1 h-2 bg-[#B1CCC9] rounded">
                  <div className="h-2 bg-[#0F2D20] rounded" style={{ width: "33%" }}></div>
                </div>
                <span className="ml-4 text-[#0F2D20]/70 text-sm">Step 1 of 3</span>
              </div>
              <form className="space-y-6">
                <div>
                  <label className="block font-semibold mb-2 text-[#0F2D20]">
                    Select Laundry
                  </label>
                  <select className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20]">
                    <option value="">-- Select Laundry --</option>
                    <option value="laundry1">Laundry A</option>
                    <option value="laundry2">Laundry B</option>
                    <option value="laundry3">Laundry C</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-semibold mb-2 text-[#0F2D20]">
                      Pickup Address
                    </label>
                    <input
                      type="text"
                      placeholder="123 Main St, Colombo"
                      className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-2 text-[#0F2D20]">
                      Delivery Address
                    </label>
                    <input
                      type="text"
                      placeholder="123 Main St, Colombo"
                      className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-2 text-[#0F2D20]">
                    Special Instructions
                  </label>
                  <textarea
                    rows={4}
                    className="w-full bg-[#FEFEFE]/40 border border-[#0F2D20]/20 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2D20]/30 text-[#0F2D20] placeholder-[#0F2D20]/50"
                    placeholder="Any notes for laundry..."
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#0F2D20] text-white px-8 py-3 rounded-lg hover:opacity-90 transition-opacity font-semibold shadow-md"
                >
                  Place Order
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

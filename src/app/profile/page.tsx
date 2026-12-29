"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import PageIntro from "@/components/PageIntro";
const Footer = dynamic(() => import("@/components/Footer"));
import RightNavbar from "@/components/RightNavbar";
import { useAuth } from "@/contexts/AuthContext";
import { User, Mail, Phone, LogOut, Save, Shield } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, updateProfile, isAuthenticated, isAdmin } = useAuth();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    district: "",
    province: "",
    postalCode: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        district: user.district || "",
        province: user.province || "",
        postalCode: user.postalCode || "",
      });
    }
  }, [user, isAuthenticated, router]);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage("");

    await updateProfile(formData);
    
    setMessage("บันทึกข้อมูลสำเร็จ");
    setIsEditing(false);
    setIsSaving(false);

    setTimeout(() => setMessage(""), 3000);
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Header />
      <RightNavbar />

      {/* Banner */}
      <PageIntro title="โปรไฟล์" description="ดูและแก้ไขข้อมูลติดต่อที่ใช้ตอนสั่งซื้อ" />

      <div className="container-custom py-12">
        <div className="max-w-2xl mx-auto">
          {/* Profile Header */}
          <div className="panel mb-6 p-6 md:p-8">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-gray-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-green-950">
                      {user.firstName} {user.lastName}
                    </h2>
                    {isAdmin && (
                      <span className="px-2 py-1 text-xs font-light bg-blue-50 text-blue-600 border border-blue-200 rounded">
                        Admin
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#3d4d42]">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="btn-primary"
                  >
                    <Shield className="w-4 h-4" />
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="btn-secondary"
                >
                  <LogOut className="w-4 h-4" />
                  ออกจากระบบ
                </button>
              </div>
            </div>

            {message && (
              <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded text-sm font-light mb-4">
                {message}
              </div>
            )}
          </div>

          {/* Profile Form */}
          <div className="panel p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-green-950">
                ข้อมูลส่วนตัว
              </h2>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="focus-ring rounded-md text-sm font-semibold text-green-800 hover:underline"
                >
                  แก้ไข
                </button>
              )}
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="field-label">
                    ชื่อ
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      className="field"
                    />
                  ) : (
                    <p className="py-2.5 text-sm text-green-950">
                      {formData.firstName || "-"}
                    </p>
                  )}
                </div>
                <div>
                  <label className="field-label">
                    นามสกุล
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      className="field"
                    />
                  ) : (
                    <p className="py-2.5 text-sm text-green-950">
                      {formData.lastName || "-"}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="field-label">
                  อีเมล
                </label>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <p className="py-2.5 text-sm text-green-950">
                    {formData.email}
                  </p>
                </div>
              </div>

              <div>
                <label className="field-label">
                  เบอร์โทรศัพท์
                </label>
                {isEditing ? (
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="field pl-10"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <p className="py-2.5 text-sm text-green-950">
                      {formData.phone || "-"}
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-6 mt-6">
                <h3 className="mb-4 text-sm font-semibold text-green-950">
                  ที่อยู่สำหรับจัดส่ง
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="field-label">
                      ที่อยู่
                    </label>
                    {isEditing ? (
                      <textarea
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                        rows={3}
                        className="field resize-none"
                      />
                    ) : (
                      <p className="py-2.5 text-sm text-green-950">
                        {formData.address || "-"}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="field-label">
                        อำเภอ/เขต
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.district}
                          onChange={(e) =>
                            setFormData({ ...formData, district: e.target.value })
                          }
                          className="field"
                        />
                      ) : (
                        <p className="py-2.5 text-sm text-green-950">
                          {formData.district || "-"}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="field-label">
                        จังหวัด
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.province}
                          onChange={(e) =>
                            setFormData({ ...formData, province: e.target.value })
                          }
                          className="field"
                        />
                      ) : (
                        <p className="py-2.5 text-sm text-green-950">
                          {formData.province || "-"}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="field-label">
                        รหัสไปรษณีย์
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.postalCode}
                          onChange={(e) =>
                            setFormData({ ...formData, postalCode: e.target.value })
                          }
                          className="field"
                        />
                      ) : (
                        <p className="py-2.5 text-sm text-green-950">
                          {formData.postalCode || "-"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-4 pt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="btn-primary flex-1 disabled:cursor-not-allowed disabled:bg-gray-400"
                  >
                    <Save className="w-4 h-4" />
                    {isSaving ? "กำลังบันทึก..." : "บันทึก"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      // Reset form data
                      if (user) {
                        setFormData({
                          firstName: user.firstName || "",
                          lastName: user.lastName || "",
                          email: user.email || "",
                          phone: user.phone || "",
                          address: user.address || "",
                          district: user.district || "",
                          province: user.province || "",
                          postalCode: user.postalCode || "",
                        });
                      }
                    }}
                    className="btn-secondary flex-1"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}


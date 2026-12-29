"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
const Footer = dynamic(() => import("@/components/Footer"));
import RightNavbar from "@/components/RightNavbar";
import { useAuth } from "@/contexts/AuthContext";
import { Lock, Mail, Phone } from "lucide-react";
import PageIntro from "@/components/PageIntro";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/profile");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }

    if (formData.password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    setIsLoading(true);

    try {
      const success = await register({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      });

      if (success) {
        router.push("/profile");
      } else {
        setError("อีเมลนี้ถูกใช้งานแล้ว");
      }
    } catch (error) {
      setError("เกิดข้อผิดพลาดในการสมัครสมาชิก");
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <RightNavbar />

      {/* Banner */}
      <PageIntro title="สมัครสมาชิก" description="สมัครเพื่อบันทึกข้อมูลติดต่อและติดตามคำสั่งซื้อได้สะดวกขึ้น" />

      <div className="container-custom py-12">
        <div className="max-w-md mx-auto">
          <div className="panel p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="register-first-name" className="field-label">
                    ชื่อ
                  </label>
                  <input
                    id="register-first-name"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    placeholder="ชื่อ"
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="register-last-name" className="field-label">
                    นามสกุล
                  </label>
                  <input
                    id="register-last-name"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    placeholder="นามสกุล"
                    className="field"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="field-label">
                  อีเมล
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="register-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="email@example.com"
                    className="field pl-10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-phone" className="field-label">
                  เบอร์โทรศัพท์
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="register-phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="081-234-5678"
                    className="field pl-10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-password" className="field-label">
                  รหัสผ่าน
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="register-password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    className="field pl-10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="field-label">
                  ยืนยันรหัสผ่าน
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="register-confirm-password"
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, confirmPassword: e.target.value })
                    }
                    placeholder="ยืนยันรหัสผ่าน"
                    className="field pl-10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {isLoading ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
              </button>

              <div className="text-center pt-4 border-t border-gray-100">
                <p className="mb-4 text-sm text-[#3d4d42]">
                  มีบัญชีอยู่แล้ว?
                </p>
                <Link href="/login" className="btn-secondary w-full">
                  เข้าสู่ระบบ
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}


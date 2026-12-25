"use client";

import { useParams } from "next/navigation";
import PackageForm from "@/components/package-form";

export default function EditAdminPackagePage() {
  const { id } = useParams();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Edit Package</h1>
      <PackageForm mode="admin-edit" packageId={id} redirectTo="/dashboard/admin/packages" />
    </div>
  );
}

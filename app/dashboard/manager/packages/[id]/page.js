"use client";

import { useParams } from "next/navigation";
import PackageForm from "@/components/package-form";

export default function EditPackagePage() {
  const { id } = useParams();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Edit Package</h1>
      <PackageForm mode="edit" packageId={id} />
    </div>
  );
}

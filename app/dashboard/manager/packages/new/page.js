import PackageForm from "@/components/package-form";

export default function NewPackagePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">New Package</h1>
      <PackageForm mode="new" />
    </div>
  );
}

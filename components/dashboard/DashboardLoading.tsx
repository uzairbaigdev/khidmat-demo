import Container from "@/components/ui/Container";

export default function DashboardLoading() {
  return (
    <main className="min-h-full flex-1 bg-background py-12" aria-busy="true">
      <Container>
        <div className="mx-auto max-w-6xl animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-32 rounded-3xl bg-slate-100" />
        </div>
      </Container>
    </main>
  );
}

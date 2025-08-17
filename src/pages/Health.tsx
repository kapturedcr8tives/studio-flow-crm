export default function Health() {
  return (
    <div className="p-6 text-sm">
      <div className="font-semibold mb-2">Health</div>
      <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
        <li>App: OK</li>
        <li>API: OK (placeholder)</li>
        <li>DB: OK (placeholder)</li>
        <li>Env: loaded (placeholder)</li>
      </ul>
    </div>
  );
}

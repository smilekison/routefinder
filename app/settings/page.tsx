import { Shell } from "@/components/Shell";

export default function Settings() {
  return (
    <Shell>
      <div className="muted">CONFIGURATION</div>
      <h1 className="title">Provider settings</h1>
      <div className="card">
        <h2>Ignav flight fares</h2>
        <span className="pill">FREE SELF-SERVE API · SERVER-SIDE</span>
        <p className="muted">
          Create a free account at ignav.com. The advertised free allowance is 1,000 requests with no credit card required.
          Add your personal key to the server environment as IGNAV_API_KEY. RouteFinder never sends this key to the browser.
        </p>
        <pre>IGNAV_API_KEY=your_key_here{"\n"}IGNAV_MARKET=US</pre>
        <p className="muted">
          Change IGNAV_MARKET to a supported two-letter pricing market. Search results can include airline and third-party
          fares. A returned fare is not a ticket: confirm the final price, baggage, availability and fare conditions at checkout.
        </p>
        <p><a href="https://ignav.com/" target="_blank" rel="noreferrer">Create free Ignav account ↗</a></p>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h2>Demo mode</h2>
        <p className="muted">
          When no live provider key is configured, ENABLE_DEMO_RESULTS=true displays illustrative scenarios only.
          Demo prices are not current fares or bookable offers.
        </p>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h2>Ground transport</h2>
        <p className="muted">
          Ground fares in the current foundation are indicative only. Connect licensed inventory APIs for live schedules and prices.
        </p>
      </div>
    </Shell>
  );
}

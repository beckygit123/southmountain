// south.mountain.signal.js
// Terminal-based node interface (no web server, no simulation)

const os = require("os");
const fs = require("fs");
const readline = require("readline");
const { exec } = require("child_process");

// ---- Paths ----
const BASE_DIR = "C:/NodeSystem";
const LOG_DIR = `${BASE_DIR}/Logs`;
const TRAFFIC_LOG = `${LOG_DIR}/sim_traffic.log`;
const SIGNAL_LOG = `${LOG_DIR}/signal_snapshots.log`;

// ---- Ensure folders exist ----
if (!fs.existsSync(BASE_DIR)) {
  fs.mkdirSync(BASE_DIR);
}
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR);
}

// ---- Terminal interface ----
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// ---- Menu ----
function showMenu() {
  console.clear();
  console.log("South Mountain Node Interface");
  console.log("================================");
  console.log("1. Show active network interfaces");
  console.log("2. Monitor live SIM traffic (bytes)");
  console.log("3. Run latency test");
  console.log("4. Start continuous signal logging");
  console.log("5. Exit");
  console.log("");

  rl.question("Select option (1-5): ", handleSelection);
}

// ---- Handle menu input ----
function handleSelection(choice) {
  switch (choice.trim()) {
    case "1":
      showInterfaces();
      break;
    case "2":
      monitorSimTraffic();
      break;
    case "3":
      runLatencyTest();
      break;
    case "4":
      startSignalLogging();
      break;
    case "5":
      console.log("\nNode shutting down.\n");
      process.exit(0);
    default:
      showMenu();
  }
}

// ---- Option 1: Interfaces ----
function showInterfaces() {
  console.log("\nActive Network Interfaces:\n");

  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(name => {
    nets[name].forEach(net => {
      if (net.family === "IPv4" && !net.internal) {
        console.log(`${name} → ${net.address}`);
      }
    });
  });

  pause();
}

// ---- Option 2: SIM traffic ----
function monitorSimTraffic() {
  console.log("\nMonitoring live traffic (Ctrl+C to stop)\n");

  setInterval(() => {
    exec(
      'powershell -command "Get-NetAdapterStatistics | Where {$_.Name -notmatch \'Loopback\'}"',
      (err, stdout) => {
        if (err) return;

        const stamp = new Date().toISOString();
        fs.appendFileSync(TRAFFIC_LOG, `\n${stamp}\n${stdout}`);
        console.log(stamp);
      }
    );
  }, 5000);
}

// ---- Option 3: Latency ----
function runLatencyTest() {
  console.log("\nRunning real latency test...\n");

  exec("ping -n 5 8.8.8.8", (err, stdout) => {
    if (!err) {
      console.log(stdout);
      fs.appendFileSync(
        SIGNAL_LOG,
        `\n${new Date().toISOString()}\n${stdout}`
      );
    }
    pause();
  });
}

// ---- Option 4: Continuous logging ----
function startSignalLogging() {
  console.log("\nContinuous signal logging started (Ctrl+C to stop)\n");

  setInterval(() => {
    const snapshot = {
      time: new Date().toISOString(),
      interfaces: os.networkInterfaces()
    };

    fs.appendFileSync(SIGNAL_LOG, JSON.stringify(snapshot) + "\n");
    console.log(snapshot.time);
  }, 5000);
}

// ---- Pause helper ----
function pause() {
  rl.question("\nPress ENTER to return to menu...", () => showMenu());
}

// ---- Start ----
showMenu();

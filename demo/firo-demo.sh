#!/usr/bin/env bash
# Demo script to show the Firo node installation process
# Simulates the installation output of https://node.firo.one for demonstration

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

type_text() {
    local text="$1"
    local delay="${2:-0.05}"
    local i
    for ((i=0; i<${#text}; i++)); do
        echo -n "${text:$i:1}"
        sleep "$delay"
    done
    echo
}

show_output() {
    echo -e "${GREEN}$1${NC}"
    sleep 0.25
}

clear

echo -e "${CYAN}# Install a Firo full node with one command:${NC}"
sleep 0.8
type_text "curl -fsSL https://node.firo.one | sudo bash" 0.06
sleep 0.8

echo
show_output "2026-12-08 14:20:01 - Starting Firo node setup..."
show_output "2026-12-08 14:20:01 - Disk space check passed (118 GB free on /var/lib)."
show_output "2026-12-08 14:20:02 - Checking required dependencies..."
show_output "2026-12-08 14:20:02 - All dependencies installed successfully."
show_output "2026-12-08 14:20:02 - Detected architecture: x86_64 (linux64)"
show_output "2026-12-08 14:20:03 - Fetching the latest Firo version..."
show_output "2026-12-08 14:20:03 - Latest version is v0.14.18.2"
sleep 0.3

show_output "2026-12-08 14:20:04 - Downloading firo-0.14.18.2-linux64.tar.gz..."
sleep 0.7
show_output "2026-12-08 14:20:06 - Downloading SHA256SUMS..."
show_output "2026-12-08 14:20:06 - Importing embedded Firo Release signing key..."
show_output "2026-12-08 14:20:06 - Verifying clearsigned SHA256SUMS..."
show_output "2026-12-08 14:20:07 - Signature verification passed (signed by reuben@firo.org)."
show_output "2026-12-08 14:20:07 - Verifying checksum..."
show_output "2026-12-08 14:20:07 - Checksum verification passed."
sleep 0.3

show_output "2026-12-08 14:20:08 - Extracting binaries..."
show_output "2026-12-08 14:20:09 - Creating system user 'firo'..."
show_output "2026-12-08 14:20:09 - Data directory configured securely at /var/lib/firo"
show_output "2026-12-08 14:20:09 - Installing binaries to /usr/local/bin..."
show_output "2026-12-08 14:20:10 - Systemd unit installed/updated."
show_output "2026-12-08 14:20:10 - Creating status script at /usr/local/bin/firo.sh..."
show_output "2026-12-08 14:20:11 - firod service started successfully."
show_output "2026-12-08 14:20:11 - Installation complete."

echo
echo -e "${GREEN}✅ Installation complete! Your Firo node (v0.14.18.2) is running.${NC}"
echo "   - Check status:        systemctl status firod"
echo "   - Live monitor:        firo.sh"
echo "   - View logs:           journalctl -u firod -f"
echo "   - CLI example:         sudo -u firo firo-cli -datadir=/var/lib/firo getblockchaininfo"
echo "   - Installed binaries:  firod, firo-cli, firo-tx"

sleep 2

echo
echo -e "${CYAN}# Monitor the node:${NC}"
sleep 0.8
type_text "firo.sh" 0.08
sleep 0.8

echo -e "${RED}"
cat << 'EOF'
    ███████╗██╗██████╗  ██████╗
    ██╔════╝██║██╔══██╗██╔═══██╗
    █████╗  ██║██████╔╝██║   ██║
    ██╔══╝  ██║██╔══██╗██║   ██║
    ██║     ██║██║  ██║╚██████╔╝
    ╚═╝     ╚═╝╚═╝  ╚═╝ ╚═════╝
EOF
echo -e "${NC}"
echo "  f i r o d   n o d e   v0.14.18.2"
echo "================================"
echo
echo "Monitoring firod service logs (Ctrl-C to exit)..."
echo
sleep 0.4

show_output "2026-12-08 14:20:14 Firo Core Daemon version v0.14.18.2-420fdb81d"
show_output "2026-12-08 14:20:14 Using data directory /var/lib/firo"
show_output "2026-12-08 14:20:15 P2P listening on [::]:8168 and 0.0.0.0:8168"
show_output "2026-12-08 14:20:16 UpdateTip: new best=000000000018a9f2... height=1426200 tx=12849210 progress=1.000000"
show_output "2026-12-08 14:20:17 ChainLock verified for height=1426200 (llmq_400_60)"
echo
echo -e "${YELLOW}Press Ctrl+C to exit${NC}"
sleep 2.5

"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const COMMON_COMMANDS: Record<string, { desc: string; examples: string[] }> = {
  "curl": { desc: "Transfer data from or to a server", examples: ["curl https://example.com", "curl -o output.html https://example.com", "curl -X POST -d 'data' https://api.com", "curl -H 'Content-Type: application/json' -d '{\"key\":\"val\"}' https://api.com"] },
  "grep": { desc: "Search for patterns in files", examples: ["grep 'pattern' file.txt", "grep -r 'pattern' directory/", "grep -i 'pattern' file.txt", "grep -n 'pattern' file.txt", "grep -v 'pattern' file.txt"] },
  "find": { desc: "Search for files in a directory hierarchy", examples: ["find . -name '*.js'", "find /path -type f -mtime -7", "find . -size +10M", "find . -name '*.log' -delete"] },
  "tar": { desc: "Archive and compress files", examples: ["tar -czf archive.tar.gz directory/", "tar -xzf archive.tar.gz", "tar -tf archive.tar.gz", "tar -czf backup.tar.gz --exclude='node_modules' ."] },
  "ssh": { desc: "Connect to a remote server", examples: ["ssh user@host", "ssh -p 2222 user@host", "ssh -i key.pem user@host", "ssh -L 8080:localhost:80 user@host"] },
  "git": { desc: "Distributed version control", examples: ["git init", "git clone url", "git add . && git commit -m 'message'", "git push origin main", "git pull --rebase", "git log --oneline -10"] },
  "docker": { desc: "Container management", examples: ["docker build -t image .", "docker run -d -p 8080:80 image", "docker ps", "docker logs container", "docker exec -it container bash"] },
  "chmod": { desc: "Change file permissions", examples: ["chmod 755 script.sh", "chmod +x script.sh", "chmod -R 644 directory/", "chmod u+rwx,g+rx,o+rx file"] },
  "rsync": { desc: "Sync files between locations", examples: ["rsync -avz source/ dest/", "rsync -avz --delete source/ dest/", "rsync -avz -e ssh source/ user@host:dest/"] },
  "awk": { desc: "Pattern scanning and processing", examples: ["awk '{print $1}' file.txt", "awk -F: '{print $1}' /etc/passwd", "awk '/pattern/ {print}' file.txt"] },
  "sed": { desc: "Stream editor for filtering and transforming text", examples: ["sed 's/old/new/g' file.txt", "sed -i 's/old/new/g' file.txt", "sed -n '10,20p' file.txt"] },
  "jq": { desc: "JSON processor", examples: ["jq '.' file.json", "jq '.key' file.json", "jq '.[] | .name' file.json", "echo '{\"a\":1}' | jq '.a'"] },
};

export default function TldrTool() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = Object.entries(COMMON_COMMANDS).filter(([cmd, { desc }]) =>
    !search || cmd.includes(search.toLowerCase()) || desc.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ToolShell title="tldr Pages Viewer" description="Quick reference for common commands" icon={<BookOpen className="h-6 w-6" />}>
      <ToolCard>
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search commands..." />
      </ToolCard>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {filtered.map(([cmd]) => (
          <button key={cmd} onClick={() => setSelected(cmd)} className={`glass rounded-lg p-3 text-left transition-all ${selected === cmd ? "border-green-500/40 bg-green-500/10" : ""}`}>
            <div className="font-mono font-bold text-green-400">{cmd}</div>
            <div className="text-xs text-muted-foreground truncate">{COMMON_COMMANDS[cmd].desc}</div>
          </button>
        ))}
      </div>
      {selected && COMMON_COMMANDS[selected] && (
        <ToolCard title={selected}>
          <p className="text-sm text-muted-foreground mb-3">{COMMON_COMMANDS[selected].desc}</p>
          <div className="space-y-2">
            {COMMON_COMMANDS[selected].examples.map((ex, i) => (
              <div key={i} className="glass rounded-lg p-2 font-mono text-sm flex items-center justify-between">
                <code className="text-green-400">{ex}</code>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}

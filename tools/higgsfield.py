"""Submit one Higgsfield API job, wait for it, and download the result.

Usage: python3 tools/higgsfield.py JOB.json OUT_FILE
JOB.json holds {"endpoint": "...", "upload": {"field": "local/path"}, "body": {...}}.
The API key is read from ~/.config/higgsfield/key and is never printed.
"""
import json, sys, time, uuid, pathlib, mimetypes, urllib.request, urllib.error

API = "https://api.higgsfield.ai"
# Read the credential (key-id:secret) from the private key file
KEY = (pathlib.Path.home() / ".config/higgsfield/key").read_text().strip()
AUTH = {"Authorization": f"Key {KEY}"}


def call(method, url, body=None, headers=None):
    """Send a JSON request and return the parsed JSON response."""
    data = json.dumps(body).encode() if body is not None else None
    h = {"Content-Type": "application/json", **AUTH, **(headers or {})}
    req = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        # Show the API error text without any request headers
        sys.exit(f"HTTP {e.code} on {url}: {e.read().decode()[:500]}")


def upload(path):
    """Upload a local file and return its public URL."""
    ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
    slot = call("POST", f"{API}/files/generate-upload-url", {"content_type": ctype})
    # The storage URL gets only its own headers, never the credential
    req = urllib.request.Request(slot["upload_url"], data=pathlib.Path(path).read_bytes(),
                                 method="PUT", headers=slot.get("upload_headers") or {"Content-Type": ctype})
    urllib.request.urlopen(req, timeout=120).read()
    return slot["public_url"]


def main(job_file, out_file):
    job = json.loads(pathlib.Path(job_file).read_text())
    body = dict(job["body"])
    # Upload local images and put their URLs into the body fields
    for field, path in job.get("upload", {}).items():
        url = upload(path)
        if field.endswith("[]"):
            body.setdefault(field[:-2], []).append(url)
        else:
            body[field] = url
    # Submit once; the idempotency key prevents a duplicate paid job on retry
    sub = call("POST", f"{API}/{job['endpoint']}", body, {"Idempotency-Key": str(uuid.uuid4())})
    rid = sub["request_id"]
    print("submitted", rid, flush=True)
    # Poll until the job reaches a terminal state
    while True:
        st = call("GET", f"{API}/requests/{rid}/status")
        s = st.get("status")
        if s in ("completed", "failed", "nsfw", "canceled"):
            break
        time.sleep(8)
    if s != "completed":
        sys.exit(f"job {rid} ended as {s}: {st.get('error')}")
    # Pick the video or the first image URL from the result
    url = (st.get("video") or {}).get("url") or (st.get("images") or [{}])[0].get("url")
    urllib.request.urlretrieve(url, out_file)
    print("saved", out_file)


if __name__ == "__main__":
    main(*sys.argv[1:3])

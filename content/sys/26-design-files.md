---
title: "Design: file storage and sync"
goal: Design upload, sync and sharing so that files stay the same across devices without sending them whole.
min: 30
---
@quiz "A folder that's the same on all my devices." Someone saves a 2 GB video project after changing one title. Which promise do you settle **first**, because breaking it can't be undone?
+ No saved work is ever lost, even when two devices change one file | Yes. Slow sync annoys people. A silently overwritten file is gone.
- Changes reach other devices within a second | Nice to have, and a minute's delay does no lasting harm.
- The app uses little battery | It matters on phones, and you can tune it later.
- Identical files are only stored once | That saves you money. The user can't tell.
@end

The scope: upload and download files up to 5 GB, keep devices in step, keep old versions for 30 days, share a file with another person. Editing one document together, letter by letter, is a different design and is left out.

## Don't send the whole file

Sending 2 GB again for one changed title wastes time and money, and an upload that fails at 90% starts over. So the app cuts each file into **chunks**, pieces of a few megabytes, and names each chunk by a **hash of its content**: a fixed-length fingerprint computed from the bytes. Equal bytes give the same name, and a changed byte gives a different one.

@predict py Count the chunks that would need uploading
def chunks(text, size=4):
    return [text[i:i + size] for i in range(0, len(text), size)]

old = chunks("abcdefghijklmnop")
edited = chunks("Xbcdefghijklmnop")     # first letter replaced
inserted = chunks("Xabcdefghijklmnop")  # one letter added at the front

print(sum(c not in old for c in edited), "of", len(edited))
print(sum(c not in old for c in inserted), "of", len(inserted))
== options
1 of 4\n1 of 5
1 of 4\n5 of 5
4 of 4\n5 of 5
== output
1 of 4
5 of 5
== why
Replacing a letter changes one chunk. Adding one moves every later byte into a different place, so every chunk gets new content, although almost nothing in the file is new.
== step 4
| old = abcd, efgh, ijkl, mnop
The file starts as four chunks of four.
== step 5
| edited = Xbcd, efgh, ijkl, mnop
Only the first differs.
== step 6
| inserted = Xabc, defg, hijk, lmno, p
Each boundary is still at 4, 8 and 12, but the letters have slid one place to the right.
@end

Fixed-size chunks are fine for files that are overwritten in place, such as disk images, or added to at the end, such as logs. Against insertions, some sync tools cut where the **content** says so: they slide a small window over the bytes and cut wherever its hash matches a pattern. A boundary then travels with the text around it, and an insertion changes only the chunk it lands in.

## Where things live

The bytes and the facts about them are very different, so they go to different places. Chunks go to **object storage**, keyed by their hash. A database holds the **metadata**: files, their versions, each version's list of chunk hashes in order, and who may see what. Call the list the **manifest**.

@fill py How big are the two halves?
== code
users = 20_000_000
gb_each = 5
files_each = 2_000

total_gb = users * [[gb_each]]
monthly_dollars = total_gb * 0.02          # object storage, per GB a month
metadata_bytes = users * files_each * [[1_000||1000]]   # 1 KB a file

print(total_gb // 10**6, "PB of chunks")
print(round(monthly_dollars), "dollars a month")
print(metadata_bytes // 10**12, "TB of metadata")
== output
100 PB of chunks
2000000 dollars a month
40 TB of metadata
== why
2 million dollars a month (at an approximate late 2026 price) makes every duplicate and every forgotten chunk worth hunting. 40 TB of metadata is too much for one database, so shard it by the owner of the folder: listing a folder and saving a file then stay on one shard.
@end

@quiz How should the bytes of a chunk travel from a laptop to storage?
+ Straight to object storage, with a signed URL that the app server issues | Right. Your servers check permission and hand out a short-lived address. The heavy bytes don't pass through them.
- Through an app server, which writes them to storage | Every byte then crosses your servers twice, and you pay for machines that only copy.
- Into the metadata database, next to the file's row | The database would grow by petabytes and its backups with it.
@end

@rule Saving a new version
1. The app cuts the file into chunks and hashes each.
2. It sends the manifest to the server: "I want to save these hashes".
3. The server answers with the hashes it doesn't have, and a signed upload URL for each.
4. The app uploads only those. Storage or a checking job verifies that the bytes really hash to their name.
5. The app asks to **commit**: "this file, which I had at version 6, is now this manifest". The server checks that all the chunks exist and writes version 7 in one transaction.

Until step 5 succeeds, nobody sees anything new.
@end

@why Why the bytes go first and the version last
Uploading gigabytes can fail at any point, and you can't hold a database transaction open for an hour. Chunks under content names are harmless on their own: nothing points to them yet. The commit is then a tiny write that either happens or doesn't, so no device ever sees half a file. The price is that failed uploads leave chunks behind, and something has to clean them up.
@end

@code py Plan an upload
`plan(data, size, stored)` cuts `data` (bytes) into chunks of `size`, names each by its SHA-256 as hex text, and returns two lists: the manifest, in file order, and the hashes to upload, each once and only if not in `stored`.
== starter
import hashlib

def plan(data, size, stored):
    manifest = []
    upload = []
    return manifest, upload
== solution
import hashlib

def plan(data, size, stored):
    manifest = []
    upload = []
    for i in range(0, len(data), size):
        name = hashlib.sha256(data[i:i + size]).hexdigest()
        manifest.append(name)
        if name not in stored and name not in upload:
            upload.append(name)
    return manifest, upload
== tests
import hashlib
h = lambda b: hashlib.sha256(b).hexdigest()
check("a new file", plan(b"abcdef", 4, set()), ([h(b"abcd"), h(b"ef")], [h(b"abcd"), h(b"ef")]))
check("only the changed chunk is sent", plan(b"abcdXfgh", 4, {h(b"abcd"), h(b"efgh")})[1], [h(b"Xfgh")])
check("a repeated chunk is listed twice and sent once", plan(b"aaaaaaaa", 4, set()), ([h(b"aaaa"), h(b"aaaa")], [h(b"aaaa")]))
check("an empty file", plan(b"", 4, set()), ([], []))
== hint
`data[i:i + size]` for `i` in `range(0, len(data), size)` gives the chunks, the short last one included.
== hint
`hashlib.sha256(chunk).hexdigest()` gives the name. The manifest keeps every one, the upload list only new ones.
== why
The same function resumes a broken upload: ask again, and `stored` now contains what arrived before the failure.
@end

## Two devices, one file

Your laptop and your tablet both have version 6. You edit on the tablet while it's offline, then edit on the laptop, which saves version 7. Now the tablet reconnects.

@quiz The tablet commits "version 6 is now my manifest". What should the server do?
- Accept it, because it arrived last | That throws away the laptop's work without a word. "Last writer wins" loses data here.
+ Refuse it, and keep the tablet's version as a second file beside the first | Right. Both pieces of work survive, and the person, who knows what they meant, merges them.
- Merge the two automatically, byte by byte | The server can't know how to merge a video project or a spreadsheet. A mix of bytes is usually a broken file.
@end

This is the version check from the transactions lesson, called optimistic locking: a write names the version it was based on, and succeeds only if that's still current.

@code py Commit with an expected version
`commit(path, base, manifest)` saves a new version if `base` equals the current version of `path` (0 for a file that doesn't exist). It returns `("saved", path, new_version)`. If `base` is out of date, save the manifest as version 1 of `path + " (conflict)"` and return `("conflict", that_path, 1)`. If any chunk is not in `stored`, save nothing and return `("missing", path, list_of_missing)`.
== starter
class Files:
    def __init__(self, stored):
        self.stored = stored     # chunk hashes that have arrived
        self.files = {}          # path -> (version, manifest)

    def commit(self, path, base, manifest):
        version = self.files.get(path, (0, []))[0]
        self.files[path] = (version + 1, manifest)
        return ("saved", path, version + 1)
== solution
class Files:
    def __init__(self, stored):
        self.stored = stored     # chunk hashes that have arrived
        self.files = {}          # path -> (version, manifest)

    def commit(self, path, base, manifest):
        missing = [c for c in manifest if c not in self.stored]
        if missing:
            return ("missing", path, missing)
        version = self.files.get(path, (0, []))[0]
        if base != version:
            copy = path + " (conflict)"
            self.files[copy] = (1, manifest)
            return ("conflict", copy, 1)
        self.files[path] = (version + 1, manifest)
        return ("saved", path, version + 1)
== tests
f = Files({"a", "b", "c"})
check("a new file", f.commit("notes", 0, ["a"]), ("saved", "notes", 1))
check("the next version", f.commit("notes", 1, ["a", "b"]), ("saved", "notes", 2))
check("a stale device gets a copy", f.commit("notes", 1, ["c"]), ("conflict", "notes (conflict)", 1))
check("and the winner is untouched", f.files["notes"], (2, ["a", "b"]))
check("missing chunks are named", f.commit("notes", 2, ["a", "z"]), ("missing", "notes", ["z"]))
check("and nothing changes", f.files["notes"], (2, ["a", "b"]))
== hint
Do the checks before you write anything: first the chunks, then the version.
== hint
The copy's path is a new entry in `self.files`. Leave the old one as it is.
== why
In a real database the version check and the write must be one step, such as `update files set version = 7 where id = ? and version = 6`, and then look at how many rows changed. Two separate steps would let two devices both pass the check. A real system also handles the case where the conflict copy's name is taken.
@end

## Telling the other devices

The server keeps a **change log** for each folder: entry 118, this file is now version 7. Each device remembers the number of the last entry it applied, its **cursor**.

@walk text A save on the laptop reaches the phone
== step
| row Change log: 116 | 117
| laptop cursor = 117
| phone cursor = 117
Both devices are up to date.
== step
| row Path: laptop | object storage
The laptop edits `plan.key` and uploads the two chunks the server didn't have.
== step
| row Path: laptop | metadata service | database
| row Change log: 116 | 117 | 118
| laptop cursor = 118
It commits from version 6. In one transaction the database writes version 7 and log entry 118.
== step
| row Path: metadata service | phone
| ask: What should the push to the phone contain? :: only "there is something new" | the new chunks | the whole file
The server nudges the phone over its open connection. The nudge carries no data, so losing one does no harm.
== step
| row Path: phone | metadata service
| out: changes after 117: plan.key is now version 7
The phone asks for everything after its cursor. It does the same after being offline for a month.
== step
| row Path: phone | object storage
| phone cursor = 118
It compares the manifest with chunks it already has, downloads the two new ones through signed URLs, rebuilds the file, and only then moves its cursor.
@end

## Cleaning up

Old versions expire and uploads get abandoned, leaving chunks that no manifest names. Deleting them is **garbage collection**. It has a trap: a chunk uploaded a minute ago is also named by no manifest, because its commit hasn't happened yet.

@code py Collect garbage safely
`garbage(chunks, manifests, now, grace)` returns the set of chunk hashes to delete. `chunks` maps each stored hash to the time it was last uploaded or asked about. `manifests` is every manifest still kept, one list per version. Delete only chunks that no manifest names **and** that are older than `grace`.
== starter
def garbage(chunks, manifests, now, grace):
    used = set(manifests[-1]) if manifests else set()
    return set(chunks) - used
== solution
def garbage(chunks, manifests, now, grace):
    used = {c for manifest in manifests for c in manifest}
    return {c for c, seen in chunks.items() if c not in used and now - seen > grace}
== tests
chunks = {"a": 0, "b": 0, "c": 0, "new": 95}
check("keeps what any version uses", garbage(chunks, [["a"], ["b"]], 100, 10), {"c"})
check("a fresh upload survives", "new" in garbage(chunks, [], 100, 10), False)
check("and is collected later if never committed", "new" in garbage(chunks, [], 200, 10), True)
check("shared chunks stay while one file uses them", garbage({"a": 0}, [[], ["a"]], 100, 10), set())
== hint
Gather the hashes from **all** manifests into one set.
== hint
A chunk's age is `now - chunks[hash]`.
== why
The grace period must be longer than the longest upload you allow, a day or more. When the server tells a device "I already have that chunk", it must also refresh the chunk's time, or a collection could delete it moments before the commit that relies on it.
@end

@deep Storing a chunk once for everybody
Content names make it possible to keep one copy of a film that a million people uploaded. Across users this leaks something. If the server answers "I already have it", and the app skips the upload, a person can learn whether **anyone** has stored a particular file, for example a letter whose wording they can guess. Researchers described this in 2010 (Harnik, Pinkas and Shulman-Peleg, "Side channels in cloud services"). The careful choice is to deduplicate within one account, or to make apps upload the bytes anyway and deduplicate only inside the server.

A second rule follows from the same design: a hash is not a permission. Before issuing a download URL, the server checks that this person may read a **file** whose manifest contains the chunk.
@end

@open Design "share by link": anyone with the link can view a file, until the owner switches it off. Say what is stored, what happens on a visit, and what "off" really stops.
== model
Store a share record: a long random token, the file id, the owner, an expiry, and a revoked flag. The link is `/s/{token}`. On a visit the server looks up the token, checks it isn't revoked or expired and that the owner may still share the file, then returns the current manifest with signed URLs that live for a few minutes. The bucket stays private. Switching off sets the flag, so no new URLs are issued. It can't recall what's been downloaded, and URLs already issued work until they expire, which is why they're short-lived. I'd also decide whether the link follows new versions or pins one, limit how often a token can be tried, and log visits for the owner.
== rubric
- The token is long and random, not the file id
- Permission is checked on each visit, when URLs are issued
- Signed URLs expire soon, and the bucket is private
- Is honest that revoking can't undo downloads
@end

@ask
? Why not send only the changed bytes?
Some tools do, by comparing the old and new file block by block. Chunks give most of the saving while keeping storage plain: every piece is a whole object with a name, which can be shared between versions and checked on its own.
? How big should a chunk be?
It's a trade. Small chunks send less after an edit and make far longer manifests and more requests. A few megabytes is a common middle.
? Do old versions cost as much as the file each?
No. A version is a manifest. It only adds the chunks that changed, so thirty versions of a large file may cost little more than one.
@end

@card Why name chunks by a hash of their content? :: Equal bytes get equal names, so unchanged chunks are neither uploaded nor stored again, and each chunk can be checked.
@card In what order does a file save happen? :: Upload missing chunks first, commit the new version last, in one small transaction.
@card What happens when two devices edit the same version? :: The second commit fails its version check and is kept as a conflict copy. Nothing is overwritten.

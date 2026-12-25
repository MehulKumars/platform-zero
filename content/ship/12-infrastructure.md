---
title: Environments and infrastructure as code
goal: Describe servers and services in files, read what will change before it does, and keep environments apart.
min: 30
needs: ship/containers
---
A dance school's booking site runs on a server, a database and a storage bucket (a place for files) that Priya set up last spring by clicking through a cloud provider's website. Now the school wants a second copy to try changes on.

@quiz What's the main trouble with how it was built?
- Clicking is slower than typing | Speed isn't the problem. Doing it again, exactly, is.
+ The only record of the settings is the live system and Priya's memory | Right. Nobody can review them, repeat them or see what changed.
- Websites for managing clouds are unreliable | They work. What they do leaves no file you can read.
@end

**Infrastructure** is the machinery your code runs on: servers, databases, networks, storage, DNS records. **Infrastructure as code** means writing it down in files, which live in git and change through pull requests.

## Environments

An **environment** is one complete running setup. Teams usually have these:

| Environment | Who uses it | What it's for |
|---|---|---|
| local | you | writing code |
| preview | your reviewers | one pull request's changes, then thrown away |
| staging | the team | a rehearsal that looks like production |
| production | real people | the real thing |

Keep them **alike**. If you develop with a different database from the one in production, a query can pass on your laptop and fail live. The same versions of the same services everywhere, differing only in size and settings, removes a whole class of surprise.

Keep their **data and credentials separate**. Staging has its own database and its own keys, so a mistake there can't touch a customer. Its data is made up or scrubbed, because staging is usually less protected and more people can look.

@sort What should differ between staging and production?
== buckets
Should differ
Should be the same
== items
1 The database password | A leak from staging mustn't open production.
1 Whether real cards get charged | Staging uses the payment provider's test mode.
2 The database engine and its major version | A difference here means staging can't warn you.
2 The application build | You're rehearsing what you'll ship.
1 The number and size of servers | Smaller costs less and usually behaves alike, though load testing needs more.
1 The people's records in the database | Production holds real people. Staging shouldn't.
2 The way you deploy | Each staging release then tests the production release.
== why
Same code, same kinds of parts, same process. Different secrets, data and size.
@end

## Say what you want

A **script** lists actions: create a server, then create a database. Run it twice and you may get two of each. A **declarative** file describes the end result: there is one server like this and one database like that. A tool compares that with what exists and does only what's missing.

**OpenTofu** and **Terraform** are two tools that work this way. They share one language, HCL:

```
resource "aws_db_instance" "bookings" {
  identifier        = "bookings"
  engine            = "postgres"
  instance_class    = "db.t4g.micro"
  allocated_storage = 20
  username          = "app"
  manage_master_user_password = true
}
```

Each `resource` block names a kind of thing, here a managed database from Amazon, and a local name, `bookings`. The last line asks the provider to create the password and keep it, so it isn't written in your file.

The work is a loop: **write** the files, **plan** to see what would change, then **apply** to make the change.

@code js Compute a plan
`plan(desired, actual)` compares two maps of `name` to settings. Return a list of `[action, name]`: `"create"` for names only in `desired`, `"destroy"` for names only in `actual`, `"update"` where the settings differ. Sort by name. Unchanged things don't appear. Settings are flat objects.
== starter
function plan(desired, actual) {
  return Object.keys(desired).map((name) => ["create", name]);
}
== solution
function plan(desired, actual) {
  const names = [...new Set([...Object.keys(desired), ...Object.keys(actual)])].sort();
  const differs = (a, b) =>
    Object.keys({ ...a, ...b }).some((key) => a[key] !== b[key]);
  const changes = [];
  for (const name of names) {
    if (!(name in actual)) changes.push(["create", name]);
    else if (!(name in desired)) changes.push(["destroy", name]);
    else if (differs(desired[name], actual[name])) changes.push(["update", name]);
  }
  return changes;
}
== tests
const web = { size: "small", count: 1 };
check("nothing exists yet", plan({ web }, {}), [["create", "web"]]);
check("already matches", plan({ web }, { web: { count: 1, size: "small" } }), []);
check("a changed setting", plan({ web: { size: "large", count: 1 } }, { web }), [["update", "web"]]);
check("a setting removed", plan({ web: { size: "small" } }, { web }), [["update", "web"]]);
check("something no longer wanted", plan({}, { web }), [["destroy", "web"]]);
check("a mix, in name order", plan({ db: web, web: { size: "large" } }, { web, cache: web }), [["destroy", "cache"], ["create", "db"], ["update", "web"]]);
== wrong
function plan(desired, actual) {
  const changes = [];
  for (const name of Object.keys(desired).sort()) {
    if (!(name in actual)) changes.push(["create", name]);
    else if (JSON.stringify(desired[name]) !== JSON.stringify(actual[name])) changes.push(["update", name]);
  }
  return changes;
}
== hint
The names to look at come from both maps. Which names would you miss if you only looked at `desired`?
== hint
Compare settings key by key, using the keys of both objects. The order they were written in mustn't matter.
== why
Removing a block from your file is a request to **destroy** that thing. That surprises people who think of the file as a list of additions.
@end

@code js Apply twice and nothing happens
`apply(desired, actual)` returns the new state after carrying out the changes, without altering the objects passed in. The starter works the script way: it creates everything in `desired` again, under a new name if the old one is taken. Fix `apply` so that applying a second time changes nothing.
== starter
function apply(desired, actual) {
  const next = { ...actual };
  for (const [name, settings] of Object.entries(desired)) {
    let key = name;
    while (key in next) key += "-copy";
    next[key] = { ...settings };
  }
  return next;
}
== solution
function apply(desired, actual) {
  const next = {};
  for (const [name, settings] of Object.entries(desired)) next[name] = { ...settings };
  return next;
}
== tests
const desired = { web: { size: "small" }, db: { size: "large" } };
const once = apply(desired, {});
check("creates what's missing", once, desired);
check("a second apply changes nothing", apply(desired, once), once);
check("a changed setting replaces the old one", apply({ web: { size: "large" } }, { web: { size: "small" } }), { web: { size: "large" } });
check("what's no longer wanted goes", apply({}, once), {});
const before = { web: { size: "small" } };
apply({ web: { size: "large" } }, before);
check("leaves its input alone", before, { web: { size: "small" } });
== wrong
function apply(desired, actual) {
  return { ...actual, ...desired };
}
== hint
What should the world contain after `apply`? Does the old state add anything to that answer?
== hint
The result has exactly the names in `desired`, each with a copy of its settings.
== why
An operation you can repeat safely is called **idempotent**. It's why a pipeline can run apply on every merge. Real tools are more careful than this model: they change only what differs, and only destroy things they are tracking.
@end

## State: the tool's memory

Your file says `aws_db_instance.bookings`. The cloud knows a database with some ID. The **state** file records which is which. Without it, the tool couldn't tell that the database it made last week is the one in your file, and might try to create another.

State records the settings of what it manages, **including secrets** such as passwords, often in plain text. So it's kept in shared remote storage that's **locked** (two people can't apply at once), encrypted and limited to a few people. It never goes in git.

@quiz Ana deletes the state file to "clear the cache". What happens at the next plan?
- Nothing, the tool reads it all back from the cloud | It can't know which of the thousands of things in an account are the ones in your file.
+ It plans to create everything again, alongside what's already there | Right. State isn't a cache. Losing it means losing the link between file and reality.
- It destroys everything in the account | It can't destroy what it has no record of.
@end

## Read the plan before you apply

```
  # aws_db_instance.bookings must be replaced
-/+ resource "aws_db_instance" "bookings" {
      ~ storage_encrypted = false -> true # forces replacement
    }
Plan: 1 to add, 0 to change, 1 to destroy.
```

@rule The symbols in a plan
| Symbol | Meaning | Ask yourself |
|---|---|---|
| `+` | create | did I mean to add this? |
| `~` | update in place | does it restart while changing? |
| `-` | destroy | is anything in it needed? |
| `-/+` | destroy, then create a new one | **where does the data go?** |
@end

@walk text One changed line that would empty the database
Priya's pull request adds `storage_encrypted = true` to the database. It looks harmless.
== step
| change in the file = 1 line
| plan run = not yet
The diff in the pull request is tiny. Its size says nothing about what will happen.
== step
| plan = -/+ aws_db_instance.bookings
| ask: Why can't the tool just switch encryption on? :: the provider can't change that setting on an existing database | the tool is being cautious | the file has a syntax error
`forces replacement` marks the setting responsible. It can only be chosen when a database is created.
== step
| apply would = delete the old database, create an empty one
"Replace" means a new object. The rows belong to the old one and don't move by themselves.
== step
| decision = don't apply
Stop, and plan a migration: copy a snapshot into an encrypted database, switch the app over, check, then remove the old one.
== step
| safety net = prevent_destroy = true
Added in a `lifecycle` block on the database, this makes the tool refuse any plan that would destroy it. It lasts only while the block is in the file.
@end

In a team, the plan is posted on the pull request, so a reviewer reads what will really happen as well as the lines that changed.

@spot hcl A security group is a cloud firewall that lists who may connect. Which line opens this database to the whole internet?
== code
resource "aws_security_group" "database" {
  name = "bookings-db"  ~~ A name only.
  ingress {
    from_port   = 5432  ~~ PostgreSQL's usual port, which the app needs.
    to_port     = 5432  ~~ The same port, so the range is a single port.
    protocol    = "tcp"  ~~ PostgreSQL speaks TCP.
    cidr_blocks = ["0.0.0.0/0"] #!!
  }
}
== why
`0.0.0.0/0` means every IPv4 address. If the database has a public address, anyone can now try passwords against it. Allow only the app's own security group or private network. This is **least privilege**: each person and part gets the access its job needs and no more.
@end

## Drift and modules

**Drift** is the gap between the files and reality, usually caused by a manual change in the provider's website. The next plan shows it, and applying would put things back as the file says.

A **module** is a folder of resources with inputs, used like a function: one "web service" module, called once for staging with a small size and once for production with a large one. The two can't differ by accident.

@open On Friday night the site was failing, and Sam raised the database size by hand on the provider's website. It fixed the problem. On Monday, a plan for an unrelated change shows `~ instance_class = "db.t4g.medium" -> "db.t4g.micro"`. What happens if you apply, and what do you do?
== model
"Applying would shrink the database back to micro, probably restarting it, and bring Friday's failure back. I won't apply yet. I'll check with Sam that medium is still needed, change the file to medium in a pull request, and run the plan again: that line should disappear, leaving only my change. Then we agree that urgent manual changes get written into the code the same day, and have the pipeline run a plan on a schedule so drift shows up."
== rubric
- Sees that apply would undo the fix
- Doesn't apply until the difference is understood
- Brings the file into line with reality, through review
- Checks with a new plan
- Suggests how to notice or prevent drift next time
@end

## Money

Things left running are billed whether anyone uses them. Destroy preview environments when their pull request closes, and set a **budget alert** on day one. An alert tells you that spending has passed a figure. By itself it doesn't stop the spending, so someone has to read it.

@quiz A colleague says, "My change is two lines, so it's safe to apply without planning." What's the best answer?
- Two lines are fine if they're reviewed | A review of the lines can't show that a setting forces replacement.
+ The size of the change doesn't tell you its effect. Read the plan | Right. One line can destroy a database.
- Apply to production first, to see quickly | Then the first time you learn the effect is on real data.
@end

@ask
? Do I need this for a small project on a managed host?
Often not. If your host is configured by one small file in the repository, that already is infrastructure as code. Reach for OpenTofu when you have several services to keep in step.
? OpenTofu or Terraform?
They use the same language and the same ideas. OpenTofu is open source. Terraform is made by HashiCorp under a source-available licence. Follow what your team uses.
? Can I still use the provider's website?
For looking, yes. For changes, go through the code, except in an emergency, and then write the change into the files straight afterwards.
@end

@card What is Terraform or OpenTofu state for? :: It records which real resource each block in your files refers to.
@card What should you look for first in a plan? :: Anything destroyed or replaced, because data can go with it.
@card What is drift? :: Reality no longer matching the files, usually after a change made by hand.
@card What differs between staging and production? :: Data, credentials and size. The code, the kinds of services and the way you deploy stay the same.

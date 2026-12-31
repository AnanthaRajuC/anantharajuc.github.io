---
title: "Working with APIs from the command line"
date: 2026-12-31
description: "curl with jq, yq, xh and Hurl on Windows and Linux: how to install them, an example of each, and where the quoting differs."
tags: ["CLI", "Linux", "Windows"]
image: "https://images.unsplash.com/photo-1426927308491-6380b6a9936f?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=2000"
imageCredit: {"name": "Barn Images", "url": "https://unsplash.com/@barnimages"}
---

`curl` gets you a response from an API. A few more tools make that response easier to read, build and test, and they work the same way on Windows and Linux. Only installing them and quoting differ. The screenshots are from Ubuntu 26.04.

## Start with curl

Windows has shipped it since Windows 10 version 1803. On Ubuntu, install it if it is missing:

```shell
sudo apt install curl
```

Then check it:

```shell
curl --version
curl -s "https://postman-echo.com/get?test=123&lang=en"
```

The quotes matter. Without them, `&` is read as the end of the command.

![Terminal showing the curl version, then the JSON that postman-echo returns on one line](/content/images/2026/12/api-tools-1-curl.png)

**In Windows PowerShell 5.1, `curl` is something else.** It is an alias for `Invoke-WebRequest`, which takes different options. Type `curl.exe` there to get the real one.

## Install the rest

### Windows

`winget` comes with Windows 11 and recent versions of Windows 10.

```shell
winget install jqlang.jq
winget install MikeFarah.yq
winget install ducaale.xh
winget install Orange-OpenSource.Hurl
```

Open a new terminal window afterwards, so that it picks up the new `Path`.

### Ubuntu

On 26.04:

```shell
sudo apt install jq xh hurl
sudo snap install yq
```

**Do not use `apt install yq`.** It installs a different tool with the same name, and the `yq` commands below will not work with it.

Releases before 26.04 have no `xh` or `hurl` package. Install `jq` with `apt` and `yq` with `snap` as above, then use the `xh` install script and the Hurl package from its releases page:

```shell
curl -sfL https://raw.githubusercontent.com/ducaale/xh/master/install.sh | sh

curl -LO https://github.com/Orange-OpenSource/hurl/releases/download/8.1.0/hurl_8.1.0_amd64.deb
sudo apt install ./hurl_8.1.0_amd64.deb
```

Read a script before piping it into `sh`. On ARM machines, take the `arm64` package instead, and check the [Hurl releases](https://github.com/Orange-OpenSource/hurl/releases) for a newer version.

## What each one does

| Tool | What it is for |
| --- | --- |
| [`jq`](https://jqlang.org/) | Filtering and reshaping JSON |
| [`yq`](https://github.com/mikefarah/yq) | The same for YAML |
| [`xh`](https://github.com/ducaale/xh) | Calling APIs with less typing |
| [`Hurl`](https://hurl.dev/) | Keeping requests in a file and checking the responses |

## Pick out what you need with jq

```shell
curl -s "https://postman-echo.com/get?test=123" | jq -r ".args.test"
```

This prints `123`. The `-r` option leaves off the quotes around a string.

![Terminal showing jq printing 123, then the args object formatted and coloured](/content/images/2026/12/api-tools-2-jq.png)

## Read YAML with yq

Take this `docker-compose.yml`:

```yaml
services:
  web:
    image: nginx:1.27
    ports:
      - "8080:80"
  db:
    image: postgres:17
```

List the services, or read one value:

```shell
yq ".services | keys" docker-compose.yml
yq ".services.db.image" docker-compose.yml
```

`yq` can also turn YAML into JSON, ready for `jq`:

```shell
yq -o=json "." docker-compose.yml | jq -r ".services.web.image"
```

![Terminal showing yq listing the web and db services, printing postgres:17, and passing JSON to jq to print nginx:1.27](/content/images/2026/12/api-tools-3-yq.png)

## Send JSON with xh

```shell
xh -b https://postman-echo.com/post name=demo age:=30
```

`name=demo` is sent as a string and `age:=30` as a number. There are no headers to set and no JSON to escape. `-b` prints only the response body.

![Terminal showing xh posting a name and an age, with the formatted and coloured response](/content/images/2026/12/api-tools-4-xh.png)

## Turn a request into a test with Hurl

Save this as `test.hurl`:

```text
GET https://postman-echo.com/get?test=123
HTTP 200
[Asserts]
jsonpath "$.args.test" == "123"
```

Then run it:

```shell
hurl --test test.hurl
```

![Terminal showing Hurl reporting one request executed and one file succeeded](/content/images/2026/12/api-tools-5-hurl.png)

Hurl reports whether the status and the value matched, and returns a non-zero exit code if they did not, so it fits into a build script.

## Quoting: where the two differ

The commands above use double quotes, which work on both. It changes once a filter or a request body has quotes of its own. Linux shells take single quotes around the whole thing. Command Prompt does not treat single quotes as quotes, so you escape the inner double quotes instead.

| Linux | Command Prompt |
| --- | --- |
| `jq '.name == "demo"'` | `jq ".name == \"demo\""` |
| `curl -d '{"name":"demo"}'` | `curl -d "{\"name\":\"demo\"}"` |

This matters when you copy an example from the web, because most are written for Linux. When the escaping gets hard to read, move the text into a file. `jq -f filter.jq` reads the filter from a file, and `curl -d @body.json` reads the request body from one, on either system.

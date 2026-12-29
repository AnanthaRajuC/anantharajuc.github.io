---
title: "Adding SSL Certificate to Java KeyStore"
date: 2021-06-29
updated: 2024-06-30
description: "Add a URLs security certificate to Java KeyStore."
tags: ["Java"]
image: "https://images.unsplash.com/photo-1630710577149-9220addf1fd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDE2fHxsb2NrZXJ8ZW58MHx8fHwxNjQ2NzA4NDYz&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Max Harlynking", "url": "https://unsplash.com/@harlynkingm?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the process of adding a URLs security certificate to [Java KeyStore](https://en.wikipedia.org/wiki/Java_KeyStore) to mitigate the error of **“PKIX path building failed”** and **“unable to find valid certification path to requested target”** errors.

#### Example Issue on StackOverflow

["PKIX path building failed" and "unable to find valid certification path to requested target"](https://stackoverflow.com/questions/21076179/pkix-path-building-failed-and-unable-to-find-valid-certification-path-to-requ).

#### Minimum Software Requirements

- Java
- Web Browser (Chrome, Firefox, etc.,)

#### Sample Scenario

We will be using <https://stackoverflow.com/> as the resource from which we will be exporting the security certificate and adding to the Java KeyStore on our local machine from which we would like to access the URL/API programmatically.

Replace <https://stackoverflow.com/> URL with any other URL you are encountering certification errors with.

#### Process to export the security certificate

**1. Access Certificate Details:**

- Click on the green lock icon in the URL bar of the web browser
- Click on **Certificate** option in the drop-down list.

![1-green-lock-icon](/content/images/2022/03/1-green-lock-icon.png)

2. **View Certificate Details**

- Navigate to the **Details** tab

![](/content/images/2022/03/2-details-tab.PNG)

**3. Export Certificate:**

- Click on the **Copy to file** button

![](/content/images/2022/03/3-copy-to-file.PNG)

**4. Certificate Export Wizard**

- Click on **Next** button.

![](/content/images/2022/03/4-next.PNG)

**5. Select Export Format:**

- Select the **Base-64 encoded X.509 (.CER)** format radio button option and click on **Next** button.

![](/content/images/2022/03/5-base-64.PNG)

**6. Save Certificate:**

- Click on the **browse** option and navigate to the location (folder) where you'd like the file to be saved, enter a desired file name and Click on **Next** button.

![](/content/images/2022/03/7-save.PNG)

![](/content/images/2022/03/6-save.PNG)

**7. Review Settings:**

- Settings of the certificate being exported is presented to you for review. Click on the **Finish** button to complete the certificate export process.

![](/content/images/2022/03/8-finish.PNG)

![](/content/images/2022/03/9-ok.PNG)

**8. Certificate Saved:**

- Finally, the certificate will be saved in the selected location.

![](/content/images/2022/03/10-certificate.PNG)

### Process to add the exported security certificate to Java KeyStore

1. Open command prompt as Administrator
2. Navigate to the location were the certificate was exported to.
3. Issue the following command,

- Use the **keytool** command to import the certificate

`keytool -import -alias stackoverflow -keystore "C:\Program Files\Java\jre1.8.0_25\lib\security\cacerts" -file stackoverflow.cer`

- When prompted, enter the keystore password: `changeit`.

![](/content/images/2022/03/11-issue-command.PNG)

- When Prompted with the question **Trust this certificate? [no]:**, type **yes**

![](/content/images/2022/03/12-trust-certificate-prompt.PNG)

4. Restart the machine for the changes to take into effect.

### Additional Resources

[KeyStore Explorer](https://keystore-explorer.org/index.html)

By following these steps, you should be able to add any SSL certificate to your Java KeyStore, ensuring seamless connectivity for your Java applications.

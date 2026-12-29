---
title: "Exploratory data analysis with sweetviz"
date: 2023-11-03
updated: 2024-05-26
description: "Exploratory data analysis in Python with Sweetviz: install it, load a dataset, generate an HTML report and view it in the browser."
tags: ["Data", "Python"]
image: "https://images.unsplash.com/photo-1682687220509-61b8a906ca19?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc3M3wxfDF8YWxsfDF8fHx8fHwyfHwxNjk5MDI1Njg5fA&ixlib=rb-4.0.3&q=80&w=2000"
imageCredit: {"name": "NEOM", "url": "https://unsplash.com/@neom?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

"Exploratory Data Analysis (EDA) is an analysis approach that identifies general patterns in the data. These patterns include outliers and features of the data that might be unexpected. EDA is an important first step in any data analysis." [1](https://www.epa.gov/caddis-vol4/exploratory-data-analysis#:~:text=Exploratory%20Data%20Analysis%20(EDA)%20is,step%20in%20any%20data%20analysis.)

"[Sweetviz](https://github.com/fbdesignpro/sweetviz) is an open-source Python library that generates beautiful, high-density visualizations to kickstart EDA (Exploratory Data Analysis) with just two lines of code. Output is a fully self-contained HTML application."

**Installation**

Before installing Sweetviz, you need to ensure that Python is installed on your system. You can check this by opening your command line or terminal and running the following command:

```shell
python --version
```

If Python is installed, this command will display the version number. For example, you might see something like Python **3.8.10**. If Python is not installed, you can download and install it from the official Python website.

![](/content/images/2023/11/python_version_check.png)

Once Python is installed, you can proceed to install Sweetviz using pip. Run the following command in your command line or terminal:

```shell
pip install sweetviz
```

![](/content/images/2023/11/pip_install_sweetviz.png)

**Basic Program**

Once Sweetviz is installed, you can create a simple program to generate a data report. We'll use the Titanic dataset for this example.

```python
import pandas as pd
import sweetviz as sv

# Load the dataset
data = pd.read_csv('titanic.csv')

# Generate the Sweetviz report
report = sv.analyze(data)

# Display the report in the browser
report.show_html()
```

**Explanation of the Code**

1. **Import Libraries:** Import the necessary libraries, pandas for data manipulation and sweetviz for generating the report.
2. **Load Dataset:** Read the Titanic dataset into a Pandas DataFrame.
3. **Generate Report:** Use Sweetviz's analyze function to create a report based on the DataFrame.
4. **Show Report:** Generate an HTML report that is automatically opened in your web browser.

![](/content/images/2023/11/sweetviz_python_file_execution.png)

**Output**

After running the script, Sweetviz will generate a self-contained HTML report and open it in your default web browser. The report provides visualizations and analysis of your dataset.

![](/content/images/2023/11/sweetvizoutput.png)

**Resources**

To further enhance your understanding and usage of Sweetviz and Python scripts, here are some additional resources:

- Download the dataset used in this example: <https://github.com/datasciencedojo/datasets/blob/master/titanic.csv>
- A comprehensive guide on running Python scripts, useful for beginners: <https://www.knowledgehut.com/blog/programming/run-python-scripts#how-to-run-python-script-by-the-interpreter>

**Conclusion**

Sweetviz is a powerful tool that simplifies the process of exploratory data analysis by generating interactive reports. By following the steps outlined in this article, you can quickly start analyzing your datasets and gain valuable insights. Feel free to explore more features and customize your reports to suit your needs.

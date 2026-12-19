# Work experience

## Eternal | Applied Scientist III
September 2026 to present | Full-time, on-site in Bengaluru, Karnataka, India

- I curate training data, run supervised fine-tuning and design evaluation benchmarks using frontier open-weight models ranging from hundreds of billions to trillions of parameters.
- I lead a team of three. Recently, I’ve focused on agentic AI, particularly multi-agent systems and recursive self-improvement (RSI) of the agent harness.
- I lead literature reviews, system design and planning for new agent capabilities and benchmarks to evaluate them.
- Separately, I work on decision models, parallel constrained decoding and semantic routers that take task complexity into account.

## Amazon Development Centre India | Applied Scientist II, Core Search
May 2024 to August 2026 | Bengaluru, India | Senior-level scope

- I developed MulTE (Multi-Task Embeddings for Search Relevance using Small Language Models). I fine-tuned Qwen3 0.6B and 1.7B to handle relevance and purchase prediction in a single global model. Relevance ROC-AUC improved by 288 basis points and purchase recall by 700 basis points.
- I created FAST (Fast, Adaptable, Scalable Training). We trained on about 2.15 trillion tokens with 300+ A100 GPUs across 40 machines, reaching 92.63% GPU utilization over roughly 353 hours of uninterrupted training.
- I designed a RoBERTa semantic router that classifies query complexity so only selected queries invoke an LLM. It reduced the unexpected result rate by 245 basis points and had a multimillion-dollar revenue impact.
- I built A* (ASTAR, Amazon Search Ticket Auto-Resolution), an AI agent that resolved over 800 seller tickets about missing search results and saved about 350 hours of on-call work. A* is a separate project from the RoBERTa query router. The A* workflow loads Markdown instructions and uses Claude Sonnet 4 via Bedrock with MCP tools, stopping on completion or at 100 iterations.
- I used R3D to fine-tune a Qwen3 2B vision-language model to classify query-product matches as expected or unexpected. It achieved 0.9593 ROC-AUC and 78.6% F1. The model improved on previous models by 164 basis points.
- I optimized vLLM on AWS G5 instances to produce 48 million annotations per day with that model. Replacing frontier-model labeling cut turnaround from weeks or months to days and saved tens to hundreds of thousands of dollars in recurring costs.
- For Qwen3 0.6B models, I achieved 8 ms P95 latency at 1,400 TPS and 80% GPU utilization using torch.compile, FlashAttention, static caching and NVIDIA Triton Inference Server.
- Using frontier LLMs for synthetic annotation increased the number of highly rated, relevant products near the top of results for “best” queries by 9%.
- I mentored three Applied Scientist interns. One received a pre-placement offer.

## Hugging Face | ML Engineer, Open Source
April 2022 to May 2024 | Remote, U.S.

I created and contributed to PEFT (Parameter-Efficient Fine-Tuning) to make large-model fine-tuning accessible on consumer hardware. As a core contributor to Accelerate and the Transformers Trainer API, I integrated DeepSpeed and PyTorch Fully Sharded Data Parallel (FSDP). I wrote about these tools, QLoRA, personal coding assistants and combining FSDP with QLoRA.

Adoption figures from June 2026:
- PEFT had about 10.6 million monthly pip installs, 21,200+ stars, about 324 contributors, 36,000+ dependents, 252,000+ fine-tuned models on the Hub and roughly 1,100 paper citations.
- Accelerate had 24 million+ monthly pip installs, 9,700+ stars, 400+ contributors and 111,000+ dependents.

## Amazon Development Centre India | Applied Scientist II
March 2022 to April 2022 | Bengaluru, India

My research from this period included the multilingual semantic sourcing paper at WWW, BE3R at KDD and HISS at the SIGIR eCommerce workshop in 2022.

## Amazon Development Centre India | Applied Scientist, Sponsored Products
April 2020 to March 2022 | Bengaluru, India

- My click prediction model for Indian browse pages lifted revenue by 7.21%, aCTR by 7.59%, conversions by 9.72% and return on ad spend by 5.57%.
- I deployed two BERT relevance models on AWS SageMaker, handling about 200 jobs a week with roughly 200,000 samples each.
- My BERT smartphone-accessory compatibility model increased revenue by about 4% and clicks by about 5%.
- I published three research papers and one workshop paper at the internal Amazon Machine Learning Conference in 2021.

## Microsoft India (R&D) | Data & Applied Scientist, Bing Ads International
March 2019 to April 2020 | Bengaluru, India

I deployed over 15 click prediction models in more than five countries, increasing revenue per mille by 2–12%. User behavior features improved ROC-AUC by about 3–10%.

## Microsoft | Associate Consultant
July 2018 to February 2019 | Hyderabad, India

I led a four-person hackathon team building Know It Owl, a BERT question-answering chatbot and worked on a SharePoint Search Connector with a team of eight.

## IIT Mandi | Research Intern
May to July 2017 | Mandi, Himachal Pradesh, India

I used CNNs, RNNs and linear SVMs for single-document extractive summarization and improved on previous results by 8–10% across the CNN and Daily Mail datasets. I used Python, TensorFlow and scikit-learn.

## Indian Institute of Management Lucknow (IIM Lucknow) | Marketing Intern
January to February 2017 | Remote, India

I studied marketing management, worked through Harvard Business School cases and developed a marketing plan for an Android app.

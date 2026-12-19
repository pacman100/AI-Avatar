# Publications

[Google Scholar](https://scholar.google.com/citations?user=KIIOeqEAAAAJ&hl=en)

My Google Scholar snapshot shows 2,175 citations, an h-index of 12 and an i10-index of 13. These counts can change.

## R3D (November 2025)
Ankith M S and I co-authored “R3D - Reasoning for Search Relevance using Reinforcement Learning and Distillation.” We published it at the Amazon Machine Learning Conference 2025 (21.8% acceptance rate). The EMNLP 2025 Industry Track accepted it as a poster. The decision screenshot shows acceptance only. R3D distills labels and reasoning from a teacher model, then uses reinforcement learning to recover accuracy.

## Invited talks
- At the NeurIPS 2023 Large Language Model Efficiency Challenge, I spoke about making fine-tuning simple, efficient and extensible with PEFT.

### PyTorch Conference 2023
Younes Belkada and I presented “Training a LLaMA in your Backyard: Fine-tuning Very Large Models on Consumer Hardware” for Hugging Face. The PyTorch Foundation recording runs 22 minutes and 27 seconds.

We used LLaMA 7B to explain why training needs more memory than loading model weights alone. We compared full fine-tuning with LoRA, which freezes the base weights and trains small low-rank adapters. QLoRA also stores the frozen base weights in 4 bits. We showed how to add and save adapters using Hugging Face Transformers and PEFT, making fine-tuning practical on a consumer GPU or in Google Colab.

Examples included preference tuning, writing short ads with Llama 2 Chat, adapting Code Llama to the PEFT codebase and generating descriptions of Pokémon cards with a vision-language model. My conference poster also covered PEFT and quantization.

## Earlier papers
1. **HISS: A Novel Hybrid Inference Architecture in Embedding Based Product Sourcing using Knowledge Distillation**
   - SIGIReCom'22 Workshop
   - Authors: Ankith M S, Sourab Mangrulkar, Vivek Sembium
   - Date: 2022-06-29

2. **BE3R: BERT-based early-exit using expert routing**
   - KDD'22 Applied Data Science
   - Authors: Sourab Mangrulkar, Ankith M S, Vivek Sembium
   - Date: 2022-05-11

3. **Multilingual Semantic Sourcing using Product Images for Cross-lingual Alignment**
   - WWW'22 Industry
   - Authors: Sourab Mangrulkar, Ankith M S, Vivek Sembium
   - Date: 2022-03-13

4. **A Context-aware Convolutional Natural Language Generation model for Dialogue Systems**
   - SIGDIAL'18
   - Authors: Sourab Mangrulkar, Suhani Shrivastava, Veena Thenkanidiyoor, Dileep Aroor Dinesh
   - Date: 2018-07-01

5. **SantaCoder: don't reach for the stars!**
   - Authors: Sourab Mangrulkar et al.
   - Deep Learning for Code (DL4C) Workshop at ICLR 2023

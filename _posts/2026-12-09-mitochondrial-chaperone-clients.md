---
title: From ecological network analysis of gene expression in cancer to wet lab validation - divergent in mitochondrial chaperone/co-chaperone clients
author: Barak Rotblat
# image: /assets/img/blog/example.jpg     # optional picture at the top of the post
image: /assets/img/blog/hsp60-hsp10-c-elegans.png
image_alt: C. elegans mitochondrial stress reporter - hsp-60 depletion lights up the gut, hsp-10 depletion lights up muscle
excerpt: Our mitochondrial chaperone stories in two papers back to back 
---
The story began with drinking coffee with Shimon and realizing that, in bacteria, metabolic proteins have different degrees of dependence on chaperones for their folding. And this is dependent on the bacteria's lifestyle. This leads to the inevitable conclusion that some proteins depend on specific chaperones. This also means that if a chaperone is inhibited a specific group of proteins will collapse.

Mitochondria are like mini bacteria in the cell and mitochondrial chaperones are more similar to bacterial chaperones vs. cytosolic ones. So are the mitochondrial enzymes.

There are >1000 mitochondrial proteins, most of which are encoded in the nuclear genome, translated in the cytosol, and imported into the mitochondria as linear peptides through small channels. They are folded by mitochondrial chaperones to their correct structure. Nevertheless, which proteins depend upon which chaperones for their folding is not fully known.

We care about this question because understanding this is fundamental to understand metabolic reprogramming.

Metabolic reprogramming is a process where cells change state. Eg. stem cells differentiation, t cell expansion, and cancer. One of the features of cancer is the ability to change states to respond to therapy, to migrate and populate different physiological niches.

This reprogramming is executed by transactional programs leading to changes in the expansion of metabolic enzymes targeted to the mitochondria. Some of the best known transcription factors promote metabolic reprogramming in cancer by engaging their target genes including HIF1A, NRF2, P53, and MYC.

We reasoned that if our model is true, and specific proteins depend on specific chaperones, evolution will ensure that chaperone expression will be coordinated with that of their targets in a supply and demand kind of way.

We teamed with Shai Pilosof and Geut Galai and used expression data from cancer and ecological network analysis to construct the mitochondrial-chaperone coexpression network predicting which proteins are dependent on which chaperone.
A surprising finding from this network was that two transcripts encoding two proteins coming together to form a barrel and lid molecular chaperone (HSP60/HSPD10 or GroEL/GroES in bacteria or HSPD1/HSPE1 in humans) are found in two different clusters of the network predicting they are important for the folding of distinct proteins and will therefore have distinct biological functions.

Now all this comp stuff is great but we wanted to test our model experimentally. Can we validate these findings using wet lab experiments??

First we wanted to see if we can find a new client for HSPD1 and if this client is predicted from the network. This is more easily said than done. Hila Ben-David Butbul, PhD took on the challenge and generated HSPD1 knockdown cells. Now, we do this all the time, but Hila couldn't get a consistent good knockdown. CRISPR also didn't work, Hila didn't get knockout colonies, probably because HDPD1 is an essential gene. It was a real pain.

Björn Schumacher came to visit us at BGU (and recorded a nice podcast). Hila presented her stuff to Bjorn and he suggested using CRISPR to get heterozygote (partial knockout) and add shRNA on top of that. It worked! Finally we had a good <80% knockdown of HSPD1.

Using SILAC labeling, mitochondrial fractionation and MS/MS, Hila could identify the proteins that collapse in HSPD1-depleted cells. The list of reduced proteins included two proteins from the one carbon pathway, MTHFD2 and SHMT2, a pathway that was the most correlated with HSPD1 expression in 100,000 RNAseq experiments (maayan lab webtool).

I was a bit surprised that a few proteins have been shown to be endogenous substrates of HSPD1. I guess that most folks studying it are biochemists running experiments in vitro or cell biologists running experiments in cells. It is rare that a protein is shown to be folded by HSPD1 directly in vitro, and that the chaperone is dependent on the chaperone and interacts with it in cells.

Hila purified MTHFD2 and we got some HSPD1 and HSPE1 from Abed (thank you!). Hila set up an activity assay to measure MTHFD2 folding and found that HSPD1 can actually fold MTHFD2 and it can do so without HSPE1. This is consistent with our network analysis, which shows that MTHFD2 is co-clustered with HSPD1, not HSPE1.
Shani Gabbay, PhD joined the lab and set up PLA, to show HSPD1 and MTHFD2 interact in intact mitochondria in cell culture and tumors. Shani ran seahorse experiments to measure the effects of HSPD1 vs. HSPE1 on mitochondrial functions, and showed that MTHFD2 depends upon HSPD1 but not HSPE1 in another cell line.
This is now published in Philosophical Transactions of the Royal Society B (link below).

But can we measure the extent to which HSDP1 and HSPE1 diverged in function? It is clear that they do form a complex together that is found in all mitochondria. Our model predicted that they interact with very different proteins and, therefore, cellular pathways.

We decided to use a system approach. We resonated that if the major biological functions of HSPD1 and HSPE1 is to work together to fold the same subset of proteins, when we deplete either one or the other the cells will respond in a similar manner. While if they work separately, cellular response to depletion to ether will be very different.

A Master student in the lab, Linor Cohen , with our collaborator, Shiran Dror , and using RNAseq, we found that there is lt <10% overlap in response to HSPD1 vs. HSPE1 depletion in two cell lines at the transcriptomic level. Out of hundreds of genes changing expression only very few are shared between either depletion.
Hila and Shani also collaborated with Ifat Abramovich and Albert to measure how HSPD1 and HSPE1 depletion affects metabolism and found that they affect very different metabolic pathways, as HSPD1 depletion leads to changes in nucleotide metabolism (fits with the one-carbon pathway) and HSPE1 with lipid metabolism.
We wanted to test our idea using a whole organism with our collaborator Anat Ben-Zvi . Anat has a c. elegans strain with a GFP-reporter of the mitochondrial unfolded protein response (mtUPR). This is a transcriptional pathway activated in cells when there are lots of misfolded proteins in the mitochondria. We discussed the experiments and wondered if we deplete HSPD1 (HSP60), the tail will light up, and if we deplete HSPE1 (HSP10), the head will light up. This will show that they have distinct biological functions because if they work together to find the same proteins we expect a similar pattern and if they work separately then we expect the pattern to be different. Sufa Sued-Hendrickson ran the experiment and found that HSP60 pollution lights up the gut while HSP10 depletion lights up the intestine.

To sum up, we were able to confirm the prediction from our ecological network analysis that HSPD1, but not HSPE1, is important for the folding of MTHFD2, an important one-carbon pathway protein and that HSPD1 and HSPE1 diverged in function.

We wrote this up and preprinted the paper. We were happy with it (so was the AI, we got a QED Science score of 94). In parallel, we send it out for review in Review Commons. We received reviews from two reviewers. Reviewer #1 wrote that nothing is new in this paper as in 1996 it was found that HSPD1 and HSPE1 have different effects on protein imported into isolated yeast mitochondria. Reviewer #2 said that these are two separate stories that should be published separately. 

We decided to split the story into two parts and submitted them back-to-back to Philosophical Transactions of the Royal Society B in a special issue "ProteostaSys: a systems view of proteostasis" https://royalsocietypublishing.org/rstb/issue/381/1960. 

We received excellent and very positive reviews. The reviewers made real efforts to help us improve the work, thank you!
What is also very satisfying is that two PhD students, Hila and Shani, each get to be first on a paper, with the other co first and Sufa as well. Here they are

[The mitochondrial chaperone HSPD1 folds MTHFD2](https://royalsocietypublishing.org/rstb/article/381/1960/20250500/483479/The-mitochondrial-chaperone-HSPD1-folds-MTHFD2)

[HSP60 and HSP10 depletion provoke distinct biological responses](https://royalsocietypublishing.org/rstb/article/381/1960/20260194/483487/HSP60-and-HSP10-depletion-provoke-distinct)

What about cancer you might ask. Well, Shatha Alassam , a masters student in the lab asked if the link between HSPD1 and MTHFD2 is relevant to cancer. This is because the one carbon pathway is important for making nucleotides and proliferation so cancer cells really need this pathway to proliferate. The one carbon is actually a target of an important chemotherapy drug, methotrexate.
Neuroblastoma is a pediatric cancer and the most aggressive neuroblastoma is driven by amplification and/or over expression of the transcription factor MYCN. MYCN drives metabolic reprogramming in neuroblastoma by upregulating the expression of MTHFD2 to promote the one carbon pathway. It also upregulates HSPD1. Hila worked a bit on neuroblastoma and found the surprising finding that HSPD1 depletion leads to MYCN down regulation! A mitochondrial chaperone affecting a nuclear transcription factor.nbsp;Shatha followed up on this and showed that indeed HSPD1 supports MYCN expression and, with our collaborators, Moshe Elkabets and DHANUSH BABU , she found that HSPD1 depletion leads to retarded tumor growth. 

This is published in a preprint:
https://www.biorxiv.org/content/10.64898/2026.09.03.749066v1

And is now under review in a journal. Update coming soon.
We wish to thank our funders: Worldwide Cancer Research for believing in our vision and thank you to the ISF for helping us develop our mitochondrial chaperones in cancer program further!



import nibabel as nib,numpy as np
from PIL import Image
a,b,c=[nib.load(f'data/{n}.nii.gz') for n in ['res-1_T1w','atlas-CerebrA_res-1_dseg','res-1_desc-brain_mask']]
for i in [a,b,c]: print(i.shape,i.affine,i.get_fdata().max())
t=a.get_fdata(); l=b.get_fdata(); m=c.get_fdata()
print(np.percentile(t[m>0],[0,10,25,50,75,90,100]),np.mean(m[l>0]),np.unique(l).size)
Image.fromarray(np.hstack([t[:,:,95].T[::-1],l[:,:,95].T[::-1]*2,m[:,:,95].T[::-1]*180]).astype('uint8')).resize((1158,458)).save('check.png')

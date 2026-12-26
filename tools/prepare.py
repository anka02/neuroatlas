from pathlib import Path
import numpy as np, nibabel as nib, scipy.ndimage as nd, fast_simplification as fs
from skimage.measure import marching_cubes
from scipy import sparse
import gzip,struct
out=Path('public')
t,l,m=[nib.load(f'data/{s}.nii.gz') for s in ['res-1_T1w','atlas-CerebrA_res-1_dseg','res-1_desc-brain_mask']]
assert t.shape==l.shape==m.shape==(193,229,193)
assert np.allclose(l.affine,t.affine) and np.allclose(m.affine,t.affine)
t=t.get_fdata(dtype=np.float32);l=l.get_fdata().astype(np.uint8);m=m.get_fdata()>0
assert np.unique(l).size==103 and m[l>0].mean()>.99
assert np.where(l==48)[0].mean()>96>np.where(l==99)[0].mean()
ids=(l.astype(int)-1)%51+1
ids[l==0]=0
brainstem=[11,2,20,50,39,46]
deep=[4,5,17,19,21,25,26,27,29,37,40,41,48,49]
cortex=(l>0)&~np.isin(ids,brainstem+deep)
def biggest(a):
    s,n=nd.label(a)
    return s==np.argmax(np.bincount(s.ravel())[1:])+1
# Enhance the local contrast of the averaged MR at the cortical boundary
hi=t-nd.gaussian_filter(t,3.8)
brain=biggest((t+1.65*hi>64)&m)
brain=nd.binary_fill_holes(brain)
# Keep T1 intensity, label index and extraction mask in native grid order
with gzip.open(out/'volume.gz','wb',compresslevel=5) as f:
    f.write(np.clip((t-20)*3.3,1,255).astype('u1').__mul__(m).tobytes())
    f.write(l.tobytes())
    f.write(np.packbits(brain).tobytes())
def smooth(v,f,n):
    i,j,k=f.T
    adj=sparse.coo_matrix((np.ones(len(i)*3),(np.r_[i,j,k],np.r_[j,k,i])),shape=(len(v),len(v))).tocsr()
    adj=adj+adj.T
    adj=sparse.diags(1/np.maximum(np.array(adj.sum(axis=1)).ravel(),1))@adj
    for _ in range(n): v+=.56*(adj@v-v)
    return v
dest=gzip.open(out/'meshes.gz','wb',compresslevel=4)
def build(id,mask,sigma,ratio,n,base):
    box=nd.find_objects(mask.astype('u1'))[0]
    box=tuple(slice(max(0,b.start-10),b.stop+10) for b in box)
    a=mask[box].astype('f')
    v,f,_,_=marching_cubes(nd.gaussian_filter(a,sigma),.47,gradient_direction='ascent',allow_degenerate=False)
    v,f=fs.simplify(v,f,target_reduction=ratio)
    v=smooth(v,f,n)
    density=sum(nd.map_coordinates(nd.gaussian_filter(base[box].astype('f'),s),v.T,order=1)*w for s,w in [(1.9,.55),(5,.3),(9,.15)])
    ao=np.clip(1.12-2.22*(density-.35),.12,1.)
    v+=np.array([b.start for b in box])
    shade=np.rint(ao*255)
    if id>=110:
        shade+=256*ids[tuple(keys[tree.query(v)[1]].T)]
    dest.write(struct.pack('<III',id,len(v),len(f)))
    dest.write(np.column_stack([np.rint(v*100),shade]).astype('<u2').tobytes())
    dest.write(f.astype('<u4').tobytes())
    print(id,len(v),flush=True)
# Outer sheet and individual internal regions share physical coordinates.
main=brain&~nd.binary_dilation(np.isin(ids,brainstem),iterations=1)
for side in [0,1]:
    half=(np.arange(193)[:,None,None]>=96)==bool(side)
    shell=biggest(main&half)
    from scipy.spatial import cKDTree
    keys=np.argwhere(cortex&half)
    tree=cKDTree(keys)
    build(110+side,shell,.84,.64,6,brain)
    for id in range(1,52):
        orig=id+(0 if side else 51)
        build(orig,l==orig,.65,.45 if id in deep+brainstem else .75,4,l==orig)
dest.close()

import cv2, json, pathlib
source=pathlib.Path(r'C:\Users\ricar\Videos\Gravações de Tela\Gravação de Tela 2026-11-23 112618.mp4')
out=pathlib.Path(__file__).resolve().parent.parent/'art'/'video-reference'
out.mkdir(parents=True,exist_ok=True)
cap=cv2.VideoCapture(str(source))
fps=cap.get(cv2.CAP_PROP_FPS); frames=cap.get(cv2.CAP_PROP_FRAME_COUNT)
duration=frames/fps
metadata={'duration_seconds':duration,'fps':fps,'frames':frames,'width':cap.get(3),'height':cap.get(4)}
print(json.dumps(metadata))
(out/'metadata.json').write_text(json.dumps(metadata,indent=2))
images=[]
for i in range(16):
    sec=(duration-1)*i/15
    cap.set(cv2.CAP_PROP_POS_MSEC,sec*1000)
    ok,im=cap.read()
    if not ok:continue
    cv2.imwrite(str(out/f'frame-{i:02d}.jpg'),im)
    small=cv2.resize(im,(640,360))
    cv2.rectangle(small,(0,0),(140,28),(0,0,0),-1)
    cv2.putText(small,f'{int(sec)//60}:{int(sec)%60:02d}',(8,21),cv2.FONT_HERSHEY_SIMPLEX,.6,(255,255,255),1)
    images.append(small)
import numpy as np
sheet=np.vstack([np.hstack(images[i:i+4]) for i in range(0,len(images),4)])
cv2.imwrite(str(out/'contact-sheet.jpg'),sheet)
cap.release()

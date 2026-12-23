"""Terang permukaan bulan dari letak laut dan kawah yang sebenarnya (selenografi), tanpa gambar dari luar."""
import numpy as np
from scipy.ndimage import gaussian_filter
rad = np.radians
# nama: lintang, bujur (derajat, + utara, + timur), garis tengah km, gelap
LAUT = [('Imbrium',32.8,-15.6,1146,.95),('Serenitatis',28,17.5,674,.95),('Tranquillitatis',8.5,31.4,873,1),('Crisium',17,59.1,430,1),
 ('Fecunditatis',-7.8,51.3,800,.85),('Nectaris',-15.2,35.5,340,.85),('Nubium',-21.3,-16.6,715,.8),('Humorum',-24.4,-38.6,420,.95),
 ('Procellarum utara',38,-57,900,.75),('Procellarum',18.4,-55,1150,.85),('Procellarum selatan',0,-48,850,.8),('Insularum',7.5,-30.9,512,.7),
 ('Cognitum',-10.5,-22.3,380,.75),('Vaporum',13.3,3.6,245,.7),('Frigoris barat',57,-25,520,.6),('Frigoris',57,2,520,.6),('Frigoris timur',55,28,420,.5),
 ('Medii',2,1,300,.45),('Roris',54,-56,420,.5),('Grimaldi',-5.5,-68.3,170,.9),('Plato',51.6,-9.4,105,.8),('Humboldtianum',56.8,81.5,270,.6),('Smythii',-1.7,87.1,370,.6)]
KAWAH = [('Tycho',-43.3,-11.4,1500,.55,86),('Copernicus',9.6,-20.1,640,.42,93),('Kepler',8.1,-38,420,.36,32),('Aristarchus',23.7,-47.4,300,.45,40),
 ('Langrenus',-8.9,61.1,300,.2,130),('Proclus',16.1,46.8,260,.3,28),('Stevinus',-32.5,54.2,300,.25,75),('Menelaus',16.3,16,120,.18,27)]
R = 1737.4
def arah(lin, buj):
    a,b = rad(lin), rad(buj); return np.array([np.cos(a)*np.sin(b), np.sin(a), np.cos(a)*np.cos(b)])
def derau(bentuk, sigma, benih):
    g = gaussian_filter(np.random.default_rng(benih).standard_normal(bentuk), sigma); return g/g.std()
def bulan(n):
    """-> albedo n x n (0..1) dan topeng cakram. y ke bawah."""
    y,x = np.mgrid[0:n,0:n]; x = (x+.5)/n*2-1; y = 1-(y+.5)/n*2
    r2 = x*x+y*y; ada = r2<1; z = np.sqrt(np.clip(1-r2,0,1)); P = np.stack([x,y,z],-1)
    goyang = .055*derau((n,n), n*.03, 3) + .03*derau((n,n), n*.011, 4)          # tepi laut tidak bulat sempurna
    laut = np.zeros((n,n))
    for _,lin,buj,km,g in LAUT:
        s = np.arccos(np.clip(P@arah(lin,buj),-1,1)); jari = km/2/R
        laut = np.maximum(laut, g/(1+np.exp((s-jari+goyang*(.25+2.2*jari))/.022)))
    A = .93 - .46*laut + .035*derau((n,n), n*.006, 5) + .03*derau((n,n), n*.02, 6)
    acak = derau((n,n), n*.008, 9)
    for i,(_,lin,buj,jauh,kuat,km) in enumerate(KAWAH):                          # sinar kawah muda, terputus-putus
        c = arah(lin,buj); s = np.arccos(np.clip(P@c,-1,1)); u = np.cross([0,1,0],c); u/=np.linalg.norm(u); v = np.cross(c,u)
        sudut = np.arctan2(P@v, P@u); rng = np.random.default_rng(20+i); garis = np.zeros((n,n))
        for _ in range(16):
            t = rng.uniform(-np.pi,np.pi); l = rng.uniform(.05,.16); p = rng.uniform(.3,1)*jauh/R
            garis = np.maximum(garis, np.exp(-((np.angle(np.exp(1j*(sudut-t))))/l)**2)*np.clip(1-s/p,0,1)*rng.uniform(.5,1))
        A += kuat*(garis*np.clip(.55+.4*acak,0,1) + .7*np.exp(-(s/(km/R*1.3))**2))
    return np.clip(A,0,1.15)*ada, ada, z
if __name__ == '__main__':
    from PIL import Image
    A,ada,z = bulan(700); Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8)).save('bulan.png')

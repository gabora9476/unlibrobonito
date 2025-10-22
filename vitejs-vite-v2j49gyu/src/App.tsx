import { useState, useRef, useEffect } from 'react';
import { Renderer, Program, Mesh, Triangle, Vec2 } from 'ogl';
import { Heart, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';

// ==================== DARKVEIL BACKGROUND COMPONENT ====================
function DarkVeil({ hueShift = 320, noiseIntensity = 0.15, scanlineIntensity = 0.1, speed = 0.3, scanlineFrequency = 0.5, warpAmount = 0.3 }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const parent = canvas.parentElement;

    const vertex = `
attribute vec2 position;
void main(){gl_Position=vec4(position,0.0,1.0);}
`;

    const fragment = `
#ifdef GL_ES
precision lowp float;
#endif
uniform vec2 uResolution;
uniform float uTime;
uniform float uHueShift;
uniform float uNoise;
uniform float uScan;
uniform float uScanFreq;
uniform float uWarp;
#define iTime uTime
#define iResolution uResolution

vec4 buf[8];
float rand(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}

mat3 rgb2yiq=mat3(0.299,0.587,0.114,0.596,-0.274,-0.322,0.211,-0.523,0.312);
mat3 yiq2rgb=mat3(1.0,0.956,0.621,1.0,-0.272,-0.647,1.0,-1.106,1.703);

vec3 hueShiftRGB(vec3 col,float deg){
    vec3 yiq=rgb2yiq*col;
    float rad=radians(deg);
    float cosh=cos(rad),sinh=sin(rad);
    vec3 yiqShift=vec3(yiq.x,yiq.y*cosh-yiq.z*sinh,yiq.y*sinh+yiq.z*cosh);
    return clamp(yiq2rgb*yiqShift,0.0,1.0);
}

vec4 sigmoid(vec4 x){return 1./(1.+exp(-x));}

vec4 cppn_fn(vec2 coordinate,float in0,float in1,float in2){
    buf[6]=vec4(coordinate.x,coordinate.y,0.3948333106474662+in0,0.36+in1);
    buf[7]=vec4(0.14+in2,sqrt(coordinate.x*coordinate.x+coordinate.y*coordinate.y),0.,0.);
    buf[0]=mat4(vec4(6.5404263,-3.6126034,0.7590882,-1.13613),vec4(2.4582713,3.1660357,1.2219609,0.06276096),vec4(-5.478085,-6.159632,1.8701609,-4.7742867),vec4(6.039214,-5.542865,-0.90925294,3.251348))*buf[6]+mat4(vec4(0.8473259,-5.722911,3.975766,1.6522468),vec4(-0.24321538,0.5839259,-1.7661959,-5.350116),vec4(0.,0.,0.,0.),vec4(0.,0.,0.,0.))*buf[7]+vec4(0.21808943,1.1243913,-1.7969975,5.0294676);
    buf[1]=mat4(vec4(-3.3522482,-6.0612736,0.55641043,-4.4719114),vec4(0.8631464,1.7432913,5.643898,1.6106541),vec4(2.4941394,-3.5012043,1.7184316,6.357333),vec4(3.310376,8.209261,1.1355612,-1.165539))*buf[6]+mat4(vec4(5.24046,-13.034365,0.009859298,15.870829),vec4(2.987511,3.129433,-0.89023495,-1.6822904),vec4(0.,0.,0.,0.),vec4(0.,0.,0.,0.))*buf[7]+vec4(-5.9457836,-6.573602,-0.8812491,1.5436668);
    buf[0]=sigmoid(buf[0]);buf[1]=sigmoid(buf[1]);
    buf[2]=mat4(vec4(-15.219568,8.095543,-2.429353,-1.9381982),vec4(-5.951362,4.3115187,2.6393783,1.274315),vec4(-7.3145227,6.7297835,5.2473326,5.9411426),vec4(5.0796127,8.979051,-1.7278991,-1.158976))*buf[6]+mat4(vec4(-11.967154,-11.608155,6.1486754,11.237008),vec4(2.124141,-6.263192,-1.7050359,-0.7021966),vec4(0.,0.,0.,0.),vec4(0.,0.,0.,0.))*buf[7]+vec4(-4.17164,-3.2281182,-4.576417,-3.6401186);
    buf[3]=mat4(vec4(3.1832156,-13.738922,1.879223,3.233465),vec4(0.64300746,12.768129,1.9141049,0.50990224),vec4(-0.049295485,4.4807224,1.4733979,1.801449),vec4(5.0039253,13.000481,3.3991797,-4.5561905))*buf[6]+mat4(vec4(-0.1285731,7.720628,-3.1425676,4.742367),vec4(0.6393625,3.714393,-0.8108378,-0.39174938),vec4(0.,0.,0.,0.),vec4(0.,0.,0.,0.))*buf[7]+vec4(-1.1811101,-21.621881,0.7851888,1.2329718);
    buf[2]=sigmoid(buf[2]);buf[3]=sigmoid(buf[3]);
    buf[4]=mat4(vec4(5.214916,-7.183024,2.7228765,2.6592617),vec4(-5.601878,-25.3591,4.067988,0.4602802),vec4(-10.57759,24.286327,21.102104,37.546658),vec4(4.3024497,-1.9625226,2.3458803,-1.372816))*buf[0]+mat4(vec4(-17.6526,-10.507558,2.2587414,12.462782),vec4(6.265566,-502.75443,-12.642513,0.9112289),vec4(-10.983244,20.741234,-9.701768,-0.7635988),vec4(5.383626,1.4819539,-4.1911616,-4.8444734))*buf[1]+mat4(vec4(12.785233,-16.345072,-0.39901125,1.7955981),vec4(-30.48365,-1.8345358,1.4542528,-1.1118771),vec4(19.872723,-7.337935,-42.941723,-98.52709),vec4(8.337645,-2.7312303,-2.2927687,-36.142323))*buf[2]+mat4(vec4(-16.298317,3.5471997,-0.44300047,-9.444417),vec4(57.5077,-35.609753,16.163465,-4.1534753),vec4(-0.07470326,-3.8656476,-7.0901804,3.1523974),vec4(-12.559385,-7.077619,1.490437,-0.8211543))*buf[3]+vec4(-7.67914,15.927437,1.3207729,-1.6686112);
    buf[5]=mat4(vec4(-1.4109162,-0.372762,-3.770383,-21.367174),vec4(-6.2103205,-9.35908,0.92529047,8.82561),vec4(11.460242,-22.348068,13.625772,-18.693201),vec4(-0.3429052,-3.9905605,-2.4626114,-0.45033523))*buf[0]+mat4(vec4(7.3481627,-4.3661838,-6.3037653,-3.868115),vec4(1.5462853,6.5488915,1.9701879,-0.58291394),vec4(6.5858274,-2.2180402,3.7127688,-1.3730392),vec4(-5.7973905,10.134961,-2.3395722,-5.965605))*buf[1]+mat4(vec4(-2.5132585,-6.6685553,-1.4029363,-0.16285264),vec4(-0.37908727,0.53738135,4.389061,-1.3024765),vec4(-0.70647055,2.0111287,-5.1659346,-3.728635),vec4(-13.562562,10.487719,-0.9173751,-2.6487076))*buf[2]+mat4(vec4(-8.645013,6.5546675,-6.3944063,-5.5933375),vec4(-0.57783127,-1.077275,36.91025,5.736769),vec4(14.283112,3.7146652,7.1452246,-4.5958776),vec4(2.7192075,3.6021907,-4.366337,-2.3653464))*buf[3]+vec4(-5.9000807,-4.329569,1.2427121,8.59503);
    buf[4]=sigmoid(buf[4]);buf[5]=sigmoid(buf[5]);
    buf[6]=mat4(vec4(-1.61102,0.7970257,1.4675229,0.20917463),vec4(-28.793737,-7.1390953,1.5025433,4.656581),vec4(-10.94861,39.66238,0.74318546,-10.095605),vec4(-0.7229728,-1.5483948,0.7301322,2.1687684))*buf[0]+mat4(vec4(3.2547753,21.489103,-1.0194173,-3.3100595),vec4(-3.7316632,-3.3792162,-7.223193,-0.23685838),vec4(13.1804495,0.7916005,5.338587,5.687114),vec4(-4.167605,-17.798311,-6.815736,-1.6451967))*buf[1]+mat4(vec4(0.604885,-7.800309,-7.213122,-2.741014),vec4(-3.522382,-0.12359311,-0.5258442,0.43852118),vec4(9.6752825,-22.853785,2.062431,0.099892326),vec4(-4.3196306,-17.730087,2.5184598,5.30267))*buf[2]+mat4(vec4(-6.545563,-15.790176,-6.0438633,-5.415399),vec4(-43.591583,28.551912,-16.00161,18.84728),vec4(4.212382,8.394307,3.0958717,8.657522),vec4(-5.0237565,-4.450633,-4.4768,-5.5010443))*buf[3]+mat4(vec4(1.6985557,-67.05806,6.897715,1.9004834),vec4(1.8680354,2.3915145,2.5231109,4.081538),vec4(11.158006,1.7294737,2.0738268,7.386411),vec4(-4.256034,-306.24686,8.258898,-17.132736))*buf[4]+mat4(vec4(1.6889864,-4.5852966,3.8534803,-6.3482175),vec4(1.3543309,-1.2640043,9.932754,2.9079645),vec4(-5.2770967,0.07150358,-0.13962056,3.3269649),vec4(28.34703,-4.918278,6.1044083,4.085355))*buf[5]+vec4(6.6818056,12.522166,-3.7075126,-4.104386);
    buf[7]=mat4(vec4(-8.265602,-4.7027016,5.098234,0.7509808),vec4(8.6507845,-17.15949,16.51939,-8.884479),vec4(-4.036479,-2.3946867,-2.6055532,-1.9866527),vec4(-2.2167742,-1.8135649,-5.9759874,4.8846445))*buf[0]+mat4(vec4(6.7790847,3.5076547,-2.8191125,-2.7028968),vec4(-5.743024,-0.27844876,1.4958696,-5.0517144),vec4(13.122226,15.735168,-2.9397483,-4.101023),vec4(-14.375265,-5.030483,-6.2599335,2.9848232))*buf[1]+mat4(vec4(4.0950394,-0.94011575,-5.674733,4.755022),vec4(4.3809423,4.8310084,1.7425908,-3.437416),vec4(2.117492,0.16342592,-104.56341,16.949184),vec4(-5.22543,-2.994248,3.8350096,-1.9364246))*buf[2]+mat4(vec4(-5.900337,1.7946124,-13.604192,-3.8060522),vec4(6.6583457,31.911177,25.164474,91.81147),vec4(11.840538,4.1503043,-0.7314397,6.768467),vec4(-6.3967767,4.034772,6.1714606,-0.32874924))*buf[3]+mat4(vec4(3.4992442,-196.91893,-8.923708,2.8142626),vec4(3.4806502,-3.1846354,5.1725626,5.1804223),vec4(-2.4009497,15.585794,1.2863957,2.0252278),vec4(-71.25271,-62.441242,-8.138444,0.50670296))*buf[4]+mat4(vec4(-12.291733,-11.176166,-7.3474145,4.390294),vec4(10.805477,5.6337385,-0.9385842,-4.7348723),vec4(-12.869276,-7.039391,5.3029537,7.5436664),vec4(1.4593618,8.91898,3.5101583,5.840625))*buf[5]+vec4(2.2415268,-6.705987,-0.98861027,-2.117676);
    buf[6]=sigmoid(buf[6]);buf[7]=sigmoid(buf[7]);
    buf[0]=mat4(vec4(1.6794263,1.3817469,2.9625452,0.),vec4(-1.8834411,-1.4806935,-3.5924516,0.),vec4(-1.3279216,-1.0918057,-2.3124623,0.),vec4(0.2662234,0.23235129,0.44178495,0.))*buf[0]+mat4(vec4(-0.6299101,-0.5945583,-0.9125601,0.),vec4(0.17828953,0.18300213,0.18182953,0.),vec4(-2.96544,-2.5819945,-4.9001055,0.),vec4(1.4195864,1.1868085,2.5176322,0.))*buf[1]+mat4(vec4(-1.2584374,-1.0552157,-2.1688404,0.),vec4(-0.7200217,-0.52666044,-1.438251,0.),vec4(0.15345335,0.15196142,0.272854,0.),vec4(0.945728,0.8861938,1.2766753,0.))*buf[2]+mat4(vec4(-2.4218085,-1.968602,-4.35166,0.),vec4(-22.683098,-18.0544,-41.954372,0.),vec4(0.63792,0.5470648,1.1078634,0.),vec4(-1.5489894,-1.3075932,-2.6444845,0.))*buf[3]+mat4(vec4(-0.49252132,-0.39877754,-0.91366625,0.),vec4(0.95609266,0.7923952,1.640221,0.),vec4(0.30616966,0.15693925,0.8639857,0.),vec4(1.1825981,0.94504964,2.176963,0.))*buf[4]+mat4(vec4(0.35446745,0.3293795,0.59547555,0.),vec4(-0.58784515,-0.48177817,-1.0614829,0.),vec4(2.5271258,1.9991658,4.6846647,0.),vec4(0.13042648,0.08864098,0.30187556,0.))*buf[5]+mat4(vec4(-1.7718065,-1.4033192,-3.3355875,0.),vec4(3.1664357,2.638297,5.378702,0.),vec4(-3.1724713,-2.6107926,-5.549295,0.),vec4(-2.851368,-2.249092,-5.3013067,0.))*buf[6]+mat4(vec4(1.5203838,1.2212278,2.8404984,0.),vec4(1.5210563,1.2651345,2.683903,0.),vec4(2.9789467,2.4364579,5.2347264,0.),vec4(2.2270417,1.8825914,3.8028636,0.))*buf[7]+vec4(-1.5468478,-3.6171484,0.24762098,0.);
    buf[0]=sigmoid(buf[0]);
    return vec4(buf[0].x,buf[0].y,buf[0].z,1.);
}

void mainImage(out vec4 fragColor,in vec2 fragCoord){
    vec2 uv=fragCoord/uResolution.xy*2.-1.;
    uv.y*=-1.;
    uv+=uWarp*vec2(sin(uv.y*6.283+uTime*0.5),cos(uv.x*6.283+uTime*0.5))*0.05;
    fragColor=cppn_fn(uv,0.1*sin(0.3*uTime),0.1*sin(0.69*uTime),0.1*sin(0.44*uTime));
}

void main(){
    vec4 col;mainImage(col,gl_FragCoord.xy);
    col.rgb=hueShiftRGB(col.rgb,uHueShift);
    float scanline_val=sin(gl_FragCoord.y*uScanFreq)*0.5+0.5;
    col.rgb*=1.-(scanline_val*scanline_val)*uScan;
    col.rgb+=(rand(gl_FragCoord.xy+uTime)-0.5)*uNoise;
    gl_FragColor=vec4(clamp(col.rgb,0.0,1.0),1.0);
}
`;

    const renderer = new Renderer({
      dpr: Math.min(window.devicePixelRatio, 2),
      canvas
    });

    const gl = renderer.gl;
    const geometry = new Triangle(gl);

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new Vec2() },
        uHueShift: { value: hueShift },
        uNoise: { value: noiseIntensity },
        uScan: { value: scanlineIntensity },
        uScanFreq: { value: scanlineFrequency },
        uWarp: { value: warpAmount }
      }
    });

    const mesh = new Mesh(gl, { geometry, program });

    const resize = () => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      renderer.setSize(w, h);
      program.uniforms.uResolution.value.set(w, h);
    };

    window.addEventListener('resize', resize);
    resize();

    const start = performance.now();
    let frame = 0;

    const loop = () => {
      program.uniforms.uTime.value = ((performance.now() - start) / 1000) * speed;
      program.uniforms.uHueShift.value = hueShift;
      program.uniforms.uNoise.value = noiseIntensity;
      program.uniforms.uScan.value = scanlineIntensity;
      program.uniforms.uScanFreq.value = scanlineFrequency;
      program.uniforms.uWarp.value = warpAmount;
      renderer.render({ scene: mesh });
      frame = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [hueShift, noiseIntensity, scanlineIntensity, speed, scanlineFrequency, warpAmount]);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full" />;
}

// ==================== FLOATING HEARTS COMPONENT ====================
function FloatingHearts() {
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newHeart = {
        id: Date.now() + Math.random(),
        left: Math.random() * 100,
        delay: Math.random() * 5,
        duration: 8 + Math.random() * 4
      };
      setHearts(prev => [...prev.slice(-10), newHeart]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden">
      {hearts.map(heart => (
        <div
          key={heart.id}
          className="absolute text-pink-400 opacity-30"
          style={{
            left: `${heart.left}%`,
            bottom: '-50px',
            animationDelay: `${heart.delay}s`,
            animation: `floatUp ${heart.duration}s ease-in forwards`,
            fontSize: `${20 + Math.random() * 20}px`
          }}
        >
          💗
        </div>
      ))}
      <style>{`
        @keyframes floatUp {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 0.3;
          }
          90% {
            opacity: 0.3;
          }
          100% {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

// ==================== BOOK PAGE COMPONENT ====================
function BookPage({ children, isFlipping, side = 'right' }) {
  return (
    <div
      className={`absolute top-0 ${side === 'right' ? 'left-1/2' : 'right-1/2'} w-1/2 h-full bg-gradient-to-br from-purple-900/95 to-pink-900/95 backdrop-blur-sm border border-pink-500/30 rounded-r-lg overflow-y-auto transition-all duration-700 ${
        isFlipping ? 'animate-pageFlip' : ''
      }`}
      style={{
        transformOrigin: side === 'right' ? 'left' : 'right',
        backfaceVisibility: 'hidden',
        boxShadow: '0 20px 60px rgba(255, 105, 180, 0.3), inset 0 0 30px rgba(255, 105, 180, 0.1)'
      }}
    >
      <div className="p-8 md:p-12">
        {children}
      </div>
    </div>
  );
}

// ==================== MAIN APP COMPONENT ====================
export default function LoveBook() {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);

  const pages = [
    // Portada
    {
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <h1 className="text-5xl md:text-7xl font-serif text-pink-400 mb-4 animate-pulse" style={{textShadow: '0 0 30px rgba(255, 105, 180, 0.8)'}}>
            Entre el Ser y el Tiempo
          </h1>
          <p className="text-2xl md:text-3xl text-purple-300 italic mb-12">
            Nunca es tarde para aprender
          </p>
          <div className="text-6xl mb-12 animate-bounce">💗</div>
          <p className="text-xl md:text-2xl text-pink-200 italic">
            Quiero contarte una historia...
          </p>
          <p className="text-lg text-purple-200 mt-8 max-w-md">
            Una historia sobre nosotros, sobre momentos, sobre lo que significa realmente amar.
          </p>
        </div>
      )
    },
    // Página 1
    {
      content: (
        <>
          <p className="text-purple-100 text-lg leading-relaxed mb-6">
            Últimamente he sentido un vacío que no puedo ignorar. Esos mensajes que solían alegrar mi día, los buenos días que me hacían sonreír antes de abrir los ojos, las buenas noches que me acompañaban en mis sueños cuando no dormías junto a mí... los extraño.
          </p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Siento que ya no te hago falta, que ya no soy necesario en tu día a día. Y eso, Ana, me duele más de lo que las palabras pueden expresar.
          </p>
          <div className="text-center text-6xl my-8 animate-pulse">😔</div>
        </>
      )
    },
    // Página 2
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/PZK31JZ4/photo-1-2025-10-22-18-38-20.jpg"
              alt="Nuestros momentos"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">¿Recuerdas este día? Éramos felices...</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Miro estas fotos y veo lo que fuimos, lo que construimos juntos. Cada sonrisa, cada abrazo, cada momento capturado en el tiempo me recuerda por qué no quiero dejarte ir.
          </p>
        </>
      )
    },
    // Página 3
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/q3HZJt0D/photo-2-2025-10-22-18-38-20.jpg"
              alt="Juntos"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">Tu sonrisa iluminaba todo</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            No quiero presionarte ni molestarte, pero las ganas de no perderte son tan fuertes que necesito decirte todo esto. Si aún queda algo de lo que alguna vez te hice sentir por mí, quiero que lo fortalezcamos.
          </p>
        </>
      )
    },
    // Página 4
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/8Lrd5Db1/photo-3-2025-10-22-18-38-20.jpg"
              alt="Momentos íntimos"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">En la tranquilidad de estar juntos</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Ya no quiero nada escondido. Quiero poder publicarte conmigo en las contadas fotos que subo. Quiero que tengamos algo bonito, real como lo éramos, y hasta más si es posible.
          </p>
        </>
      )
    },
    // Página 5
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/4nBFSYLp/photo-4-2025-10-22-18-38-20.jpg"
              alt="Mirando juntos"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">Compartiendo el mundo</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            No paro de pensar en ti, ni en los momentos tan bonitos y locos que tuvimos. Lo que empezó como algo sin sentido para mí, tiene ahora mucho sentido. Y no quiero que se acabe, mi demonio. 💗😈
          </p>
        </>
      )
    },
    // Página 6
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/Z1gsrfvy/photo-5-2025-10-22-18-38-20.jpg"
              alt="Amor en el auto"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">Robando besos y creando recuerdos</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Prometo tomar más fotos. Prometo darte el amor que mereces, ese amor que sé que tengo pero que tal vez me cuesta demostrar. Prometo ponerme en tus zapatos y entender lo que necesitas.
          </p>
        </>
      )
    },
    // Página 7
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/KxWT2v9G/photo-6-2025-10-22-18-38-20.jpg"
              alt="Celebrando juntos"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">Compartiendo alegrías</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Sé que ambos tenemos cosas que mejorar, nadie es perfecto. Pero en mi balanza del amor, son más las cosas buenas que me das que las negativas. Por eso quiero que nos demos una oportunidad de intentarlo de nuevo.
          </p>
        </>
      )
    },
    // Página 8
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/RkP5YHcZ/photo-7-2025-10-22-18-38-20.jpg"
              alt="Abrazados"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">Donde todo tenía sentido</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Sin secretos, sin distracciones. Enfocándonos en tener algo más bonito de lo que teníamos. Salidas, paseos, regalos, y muchas cosas más. Si me hacía falta una motivación, es la de no perderte.
          </p>
        </>
      )
    },
    // Página 9
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/8gDRCFTf/photo-9-2025-10-22-18-38-20.jpg"
              alt="Felices juntos"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">Así quiero verte siempre: sonriendo a mi lado</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Tal vez creas que no hay nada que hacer, pero si me amas como yo a ti, estoy seguro de que podemos salir de esta y de cualquier cosa que se nos atraviese. Después de la tormenta viene la calma, y ahí veremos los frutos. 🌹
          </p>
        </>
      )
    },
    // Página 10
    {
      content: (
        <>
          <div className="flex justify-center mb-6">
            <img
              src="https://i.ibb.co/GQ7pjTFc/photo-10-2025-10-22-18-38-20.jpg"
              alt="Nuestra compañera"
              className="max-w-full max-h-80 rounded-lg border-2 border-pink-400/50 shadow-2xl transition-transform hover:scale-105"
            />
          </div>
          <p className="text-pink-300 italic text-center mb-6">Hasta los pequeños momentos son especiales contigo</p>
          <p className="text-purple-100 text-lg leading-relaxed">
            Haré todo lo que deba hacer. Solo te pido que me esperes un poquito más... Te prometo que todo estará bien y será mejor que esto. Quiero un futuro bonito contigo, mi corazón rosa. 💗
          </p>
        </>
      )
    },
    // Página Final
    {
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <p className="text-xl text-purple-100 mb-8 max-w-lg">
            No hay muchas imágenes de todo lo lindo que hemos vivido, pero por ti compraría un álbum de un millón de hojas para guardar todos los momentos contigo.
          </p>
          <div className="text-6xl mb-8 animate-pulse">💗</div>
          <h2 className="text-4xl md:text-5xl font-serif text-pink-400 mb-6" style={{textShadow: '0 0 20px rgba(255, 105, 180, 0.8)'}}>
            ¿Quieres ser mi novia?
          </h2>
          <p className="text-lg text-purple-200 mb-12 max-w-md">
            Quiero estar contigo, aprender contigo, crecer contigo...
          </p>
          <div className="flex flex-col sm:flex-row gap-6">
            <button
              onClick={() => window.location.href = 'https://wa.me/584242791824?text=Sí%20quiero%20intentarlo%20de%20nuevo%20contigo%20💗'}
              className="px-12 py-4 bg-gradient-to-r from-pink-500 to-pink-600 text-white text-xl font-semibold rounded-full shadow-2xl hover:shadow-pink-500/50 hover:scale-110 transition-all duration-300"
              style={{boxShadow: '0 10px 40px rgba(255, 105, 180, 0.5)'}}
            >
              Sí, lo intentemos 💗
            </button>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-12 py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white text-xl font-semibold rounded-full shadow-2xl hover:shadow-gray-500/50 hover:scale-110 transition-all duration-300"
            >
              No puedo...
            </button>
          </div>
        </div>
      )
    },
    // Página de Rechazo
    {
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="text-8xl mb-8 animate-bounce">😢</div>
          <p className="text-3xl text-purple-300 mb-6">Entiendo... y respeto tu decisión.</p>
          <p className="text-xl text-pink-200">Siempre te amaré, mi demonio. Cuídate mucho. 💔</p>
        </div>
      )
    }
  ];

  const nextPage = () => {
    if (currentPage < pages.length - 1) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(currentPage + 1);
        setIsFlipping(false);
      }, 700);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(currentPage - 1);
        setIsFlipping(false);
      }, 700);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') nextPage();
      if (e.key === 'ArrowLeft') prevPage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage]);

  useEffect(() => {
    if (currentPage === pages.length - 1) {
      const timer = setTimeout(() => {
        window.close();
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [currentPage, pages.length]);

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      <DarkVeil 
        hueShift={320}
        noiseIntensity={0.15}
        scanlineIntensity={0.1}
        speed={0.3}
        scanlineFrequency={0.5}
        warpAmount={0.3}
      />
      <FloatingHearts />
      
      <div className="relative z-20 flex items-center justify-center min-h-screen p-4">
        <div className="relative w-full max-w-6xl aspect-[16/10] perspective-1000">
          {/* Book Container */}
          <div className="relative w-full h-full shadow-2xl">
            {/* Left Page (static) */}
            <div className="absolute top-0 right-1/2 w-1/2 h-full bg-gradient-to-bl from-purple-900/95 to-pink-900/95 backdrop-blur-sm border border-pink-500/30 rounded-l-lg overflow-hidden"
              style={{
                boxShadow: '-10px 0 30px rgba(255, 105, 180, 0.2), inset 0 0 30px rgba(255, 105, 180, 0.1)'
              }}
            >
              <div className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)'
                }}
              />
            </div>

            {/* Right Page (active content) */}
            <div className="absolute top-0 left-1/2 w-1/2 h-full bg-gradient-to-br from-purple-900/95 to-pink-900/95 backdrop-blur-sm border border-pink-500/30 rounded-r-lg overflow-hidden"
              style={{
                boxShadow: '10px 0 30px rgba(255, 105, 180, 0.2), inset 0 0 30px rgba(255, 105, 180, 0.1)'
              }}
            >
              <div className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)'
                }}
              />
              <div className="relative h-full overflow-y-auto p-8 md:p-12 scrollbar-thin scrollbar-thumb-pink-500/50 scrollbar-track-purple-900/20">
                {pages[currentPage].content}
              </div>
            </div>

            {/* Book Spine */}
            <div className="absolute top-0 left-1/2 w-2 h-full -ml-1 bg-gradient-to-b from-pink-600 to-purple-800 shadow-lg z-30"
              style={{
                boxShadow: '0 0 20px rgba(255, 105, 180, 0.5)'
              }}
            />
          </div>

          {/* Navigation Buttons */}
          {currentPage > 0 && currentPage < pages.length - 1 && (
            <button
              onClick={prevPage}
              disabled={isFlipping}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-4 bg-pink-500/80 hover:bg-pink-600 text-white rounded-full shadow-xl hover:scale-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed z-40"
            >
              <ChevronLeft size={32} />
            </button>
          )}
          
          {currentPage < pages.length - 2 && (
            <button
              onClick={nextPage}
              disabled={isFlipping}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-4 bg-pink-500/80 hover:bg-pink-600 text-white rounded-full shadow-xl hover:scale-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed z-40"
            >
              <ChevronRight size={32} />
            </button>
          )}

          {/* Page Counter */}
          {currentPage < pages.length - 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-purple-300 text-sm z-40 bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm">
              Página {currentPage + 1} de {pages.length - 1}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 2000px;
        }
        
        @keyframes pageFlip {
          0% {
            transform: rotateY(0deg);
          }
          50% {
            transform: rotateY(-90deg);
          }
          100% {
            transform: rotateY(-180deg);
          }
        }
        
        .animate-pageFlip {
          animation: pageFlip 0.7s ease-in-out;
        }

        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
        }
        
        .scrollbar-thumb-pink-500\/50::-webkit-scrollbar-thumb {
          background-color: rgba(236, 72, 153, 0.5);
          border-radius: 4px;
        }
        
        .scrollbar-track-purple-900\/20::-webkit-scrollbar-track {
          background-color: rgba(88, 28, 135, 0.2);
        }
      `}</style>
    </div>
  );
}
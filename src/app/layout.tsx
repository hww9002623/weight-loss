import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Noto_Serif_SC } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const notoSerifSC = Noto_Serif_SC({
  weight: ["400", "500", "600"],
  variable: "--font-heading-cn",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2efe8",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "流动的身体 - 减脂增肌课程",
  description: "零基础友好的减脂增肌课程，从底层理解身体，系统构建知识与训练体系。",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "流动的身体",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`h-full ${cormorant.variable} ${notoSerifSC.variable}`}>
      <head>
        <meta name="format-detection" content="telephone=no" />
        <script
          dangerouslySetInnerHTML={{
            __html: 'window.addEventListener("unhandledrejection",function(e){var t=e.reason;if(t){var n=t.message||String(t);if(n.indexOf("HMR")>-1||n.indexOf("WebSocket")>-1){e.preventDefault()}}})',
          }}
        />
      </head>
      <body className="min-h-full">{children}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
  // admin 页面不追踪
  if(location.pathname.startsWith('/admin'))return;
  var queue=[],sending=false;
  function send(type,data){
    queue.push({type:type,data:data||{}});
    flush();
  }
  function flush(){
    if(sending||!queue.length)return;
    sending=true;
    var item=queue.shift();
    fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item),keepalive:true})
      .catch(function(){})
      .finally(function(){sending=false;if(queue.length)flush();});
  }
  // 页面访问
  send('visit',{page:location.pathname+location.search});
  // 点击追踪
  document.addEventListener('click',function(e){
    var el=e.target;
    var tag=el.tagName||'';
    var text='';
    if(tag==='BUTTON'||tag==='A')text=(el.textContent||'').slice(0,50);
    else if(el.closest){var p=el.closest('button,a');if(p)text=(p.textContent||'').slice(0,50);}
    if(text)send('click',{target:text,page:location.pathname});
  },true);
  // 暴露给 AI 助手调用
  window.__trackQuestion=function(q){send('question',{question:q,page:location.pathname});};
})();`,
          }}
        />
      </body>
    </html>
  );
}

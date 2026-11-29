CREATE TABLE public.categories (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, slug text NOT NULL UNIQUE, icon text NOT NULL DEFAULT 'store');
CREATE TABLE public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name text NOT NULL, slug text NOT NULL UNIQUE, tagline text NOT NULL DEFAULT '', description text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '', neighborhood text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '', whatsapp text NOT NULL DEFAULT '',
  hours text NOT NULL DEFAULT '', is_vip boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX stores_category_id_idx ON public.stores(category_id);
CREATE INDEX stores_is_vip_idx ON public.stores(is_vip);
CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('produto','servico','promocao')),
  title text NOT NULL, description text NOT NULL DEFAULT '', price_cents integer, old_price_cents integer,
  created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX listings_store_id_idx ON public.listings(store_id);
CREATE INDEX listings_kind_idx ON public.listings(kind);
GRANT SELECT ON public.categories, public.stores, public.listings TO anon, authenticated;
GRANT ALL ON public.categories, public.stores, public.listings TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read stores" ON public.stores FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read listings" ON public.listings FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.categories (id,name,slug,icon) VALUES
('10000000-0000-0000-0000-000000000001','Moda','moda','shirt'),
('10000000-0000-0000-0000-000000000002','Alimentação','alimentacao','utensils'),
('10000000-0000-0000-0000-000000000003','Saúde e Beleza','saude-beleza','sparkles'),
('10000000-0000-0000-0000-000000000004','Casa e Construção','casa','hammer'),
('10000000-0000-0000-0000-000000000005','Tecnologia','tecnologia','smartphone'),
('10000000-0000-0000-0000-000000000006','Serviços','servicos','wrench');

INSERT INTO public.stores (id,category_id,name,slug,tagline,description,address,neighborhood,phone,whatsapp,hours,is_vip) VALUES
('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Boutique Carijós','boutique-carijos','Moda feminina com estilo mineiro','Roupas, acessórios e calçados femininos com as tendências da estação.','Rua Marechal Floriano, 210','Centro','(31) 3721-1001','5531999110001','Seg a Sex 9h–18h, Sáb 9h–13h',true),
('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','Empório Queijo & Café','emporio-queijo-cafe','O sabor de Minas na sua mesa','Queijos artesanais, cafés especiais, doces e quitandas da região.','Av. Prefeito Mário Rodrigues Pereira, 455','Centro','(31) 3721-1002','5531999110002','Seg a Sáb 8h–19h',true),
('20000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000003','Studio Bela Lafaiete','studio-bela','Beleza e bem-estar','Salão completo: cabelo, unhas, estética e maquiagem.','Rua Melo Viana, 88','São Sebastião','(31) 3721-1003','5531999110003','Ter a Sáb 9h–19h',true),
('20000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000005','TecnoCell Lafaiete','tecnocell','Celulares, acessórios e assistência','Venda de smartphones, acessórios e conserto em até 1 hora.','Rua Tiradentes, 320','Centro','(31) 3721-1004','5531999110004','Seg a Sáb 9h–18h',true),
('20000000-0000-0000-0000-000000000005','10000000-0000-0000-0000-000000000004','Casa Forte Materiais','casa-forte','Tudo para sua obra','Materiais de construção, ferragens, tintas e entrega rápida.','Av. Pedro Fonseca, 1200','Carijós','(31) 3721-1005','5531999110005','Seg a Sex 7h–18h, Sáb 7h–12h',true),
('20000000-0000-0000-0000-000000000006','10000000-0000-0000-0000-000000000002','Pizzaria Bella Queluz','bella-queluz','Pizza no forno a lenha','Pizzas tradicionais e especiais com delivery para toda a cidade.','Rua Benjamin Constant, 77','Centro','(31) 3721-1006','5531999110006','Todos os dias 18h–23h30',false),
('20000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000006','Auto Center Lafaiete','auto-center','Mecânica de confiança','Revisão, freios, suspensão, alinhamento e balanceamento.','Rodovia BR-040, km 620','Museu','(31) 3721-1007','5531999110007','Seg a Sex 8h–18h',false),
('20000000-0000-0000-0000-000000000008','10000000-0000-0000-0000-000000000003','Farmácia Vida Plena','vida-plena','Saúde perto de você','Medicamentos, dermocosméticos e aferição de pressão grátis.','Rua Coronel Albino, 15','Rosário','(31) 3721-1008','5531999110008','Todos os dias 7h–22h',false),
('20000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000001','Esporte Total','esporte-total','Vista seu movimento','Tênis, roupas fitness e artigos esportivos.','Av. Telésforo Cândido de Resende, 501','Paulo VI','(31) 3721-1009','5531999110009','Seg a Sáb 9h–18h',false),
('20000000-0000-0000-0000-000000000010','10000000-0000-0000-0000-000000000006','Pet Amigo','pet-amigo','Banho, tosa e carinho','Pet shop com banho e tosa, veterinário e rações.','Rua Lafaiete, 140','Angélica','(31) 3721-1010','5531999110010','Seg a Sáb 8h–18h',false);

INSERT INTO public.listings (store_id,kind,title,description,price_cents,old_price_cents) VALUES
('20000000-0000-0000-0000-000000000001','promocao','Vestidos de verão com 30% off','Coleção nova com desconto até o fim do mês.',13990,19990),
('20000000-0000-0000-0000-000000000001','produto','Bolsa de couro artesanal','Feita por artesãs da região.',22900,null),
('20000000-0000-0000-0000-000000000002','produto','Queijo Canastra meia-cura (1kg)','Direto do produtor.',6990,null),
('20000000-0000-0000-0000-000000000002','promocao','Café especial: leve 3 pague 2','Cafés das Vertentes, 250g.',4500,6750),
('20000000-0000-0000-0000-000000000003','servico','Corte + escova','Com profissionais especializados.',8000,null),
('20000000-0000-0000-0000-000000000003','promocao','Pé e mão por R$ 45','Somente às terças e quartas.',4500,6000),
('20000000-0000-0000-0000-000000000004','servico','Troca de tela em 1 hora','Peças com garantia de 90 dias.',29900,null),
('20000000-0000-0000-0000-000000000004','produto','Fone Bluetooth','Bateria de até 30 horas.',14900,null),
('20000000-0000-0000-0000-000000000005','promocao','Tinta acrílica 18L','Preço especial de inverno.',28900,35900),
('20000000-0000-0000-0000-000000000005','servico','Entrega no mesmo dia','Para pedidos até as 12h.',null,null),
('20000000-0000-0000-0000-000000000006','promocao','Terça da pizza: 2 grandes por R$ 79','Sabores tradicionais.',7900,11000),
('20000000-0000-0000-0000-000000000006','produto','Pizza Mineira','Linguiça, queijo minas e milho.',5900,null),
('20000000-0000-0000-0000-000000000007','servico','Alinhamento e balanceamento','Agende pelo WhatsApp.',12000,null),
('20000000-0000-0000-0000-000000000007','promocao','Troca de óleo com 20% off','Filtro incluso.',15900,19900),
('20000000-0000-0000-0000-000000000008','servico','Aferição de pressão','Gratuito, todos os dias.',0,null),
('20000000-0000-0000-0000-000000000008','produto','Protetor solar FPS 50','200ml.',5990,null),
('20000000-0000-0000-0000-000000000009','produto','Tênis de corrida','Amortecimento leve.',34900,null),
('20000000-0000-0000-0000-000000000009','promocao','Camisetas dry-fit 3 por R$ 99','Várias cores.',9900,14970),
('20000000-0000-0000-0000-000000000010','servico','Banho e tosa','Cães de pequeno porte.',7000,null),
('20000000-0000-0000-0000-000000000010','produto','Ração premium 15kg','Cães adultos.',18900,null);
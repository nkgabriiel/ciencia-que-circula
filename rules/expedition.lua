-- Trilha da Luz. O navegador desenha o estado. O jogo roda nesta função Lua.
local rows = {
  "TTTTTTTTTTTTTTTWWWTTTTTT",
  "TTTTTTTTTTTTTTTWWWTTTTTT",
  "TTggggggggggggTWWWTTggTT",
  "TTgggcccccgggggWWWgggggT",
  "TTgggcccccgggggWWWggTggT",
  "TTgggcccccgggggWWWgggpgT",
  "TTgggcccccgggggWWWgpppgT",
  "TTgggggpppppgggWWWgpgpgT",
  "Tgpggggpgggpppp===ppppgT",
  "TgpppppppgppgggWWWgggpgT",
  "TgpgpgpggpppgggWWWggppgT",
  "TggpppppppgggggWWWgggpgT",
  "TTgggggggTgggTTWWWggggTT",
  "TTTTTTTTTTTTTTTWWWTTTTTT",
}
local W, H = #rows[1], #rows
local trail_rows = rows
local door = {7,6}
local directions = {{0,-1,"up"},{-1,0,"left"},{1,0,"right"},{0,1,"down"}}
local by_dir = {}
for _, d in ipairs(directions) do by_dir[d[3]] = d end
-- Diagonais. O personagem olha para o lado, porque os sprites têm quatro vistas.
local diagonals = {["up-left"]={-1,-1,"left"},["up-right"]={1,-1,"right"},["down-left"]={-1,1,"left"},["down-right"]={1,1,"right"}}
local eight_ways = {}
for _, d in ipairs(directions) do eight_ways[#eight_ways+1]=d end
for _, name in ipairs({"up-left","up-right","down-left","down-right"}) do eight_ways[#eight_ways+1]=diagonals[name] end
local trail_objects = {
  {id="iris", x=5,y=10, label="Íris", kind="guide"},
  {id="guava", x=2,y=8, label="Goiabeira", kind="leaf"},
  {id="monstera", x=7,y=11, label="Costela-de-adão", kind="leaf"},
  {id="door", x=7,y=6, label="Cabana", kind="door"},
  {id="leaf", x=5,y=4, label="Folha", kind="tool"},
  {id="mask", x=6,y=4, label="Máscara", kind="tool"},
  {id="glass", x=9,y=4, label="Vidro", kind="tool"},
  {id="press", x=7,y=4, label="Bancada da prensa", kind="tool"},
  {id="shade", x=12,y=10, label="Sombra", kind="shade"},
  {id="sun", x=21,y=6, label="Sol", kind="sun"},
  {id="viewer", x=21,y=10, label="Mesa de luz", kind="viewer"},
  {id="creek", x=14,y=7, label="Riacho", kind="water"},
  {id="museum", x=2,y=11, label="Museu", kind="exit"},
}
local museum_objects = {
  {id="concept", x=5,y=4, label="Fitotipia", kind="case"},
  {id="plants", x=12,y=4, label="Herbário", kind="case"},
  {id="history", x=19,y=4, label="História", kind="case"},
  {id="fossils", x=8,y=7, label="Fósseis", kind="case"},
  {id="sky", x=16,y=7, label="Observação astronômica", kind="case"},
  {id="light", x=5,y=9, label="Luz", kind="case"},
  {id="image", x=12,y=9, label="Impressão", kind="case"},
  {id="art", x=19,y=9, label="Arte e ciência", kind="case"},
  {id="delton", x=10,y=11, label="Professor Delton", kind="guide"},
  {id="trail", x=12,y=12, label="Trilha", kind="exit"},
  {id="lab", x=21,y=12, label="Bancada", kind="exit"},
  {id="gallery", x=3,y=12, label="Galeria", kind="exit"},
}
local gallery_objects = {
  {id="gfolha", x=5,y=4, label="A folha", kind="case"},
  {id="gluz", x=12,y=4, label="Dois ensaios", kind="case"},
  {id="gimagem", x=19,y=4, label="A impressão", kind="case"},
  {id="legenda", x=5,y=9, label="Estúdio", kind="display"},
  {id="mural", x=19,y=9, label="Mural de visitantes", kind="display"},
  {id="museum", x=12,y=12, label="Museu", kind="exit"},
  {id="lab", x=21,y=12, label="Bancada", kind="exit"},
}
local museum_rows = {
  "########################",
  "########################",
  "########################",
  "#...###....###....###..#",
  "#......................#",
  "#......................#",
  "#......###.....###.....#",
  "#......................#",
  "#...###....###....###..#",
  "#......................#",
  "#......................#",
  "#......................#",
  "#......................#",
  "########################",
}
-- Segue o desenho de assets/trail-gallery.png: parede, bancos, plantas e mesas.
local gallery_rows = {
  "########################",
  "########################",
  "########################",
  "########################",
  "#...###....###....###..#",
  "###..................###",
  "#......................#",
  "#......................#",
  "#...###...........###..#",
  "#......................#",
  "#......................#",
  "#......................#",
  "###..................###",
  "########################",
}
local world, objects, by_id, on_tile, guide, guided, guide_goal, escort
local function tile(x,y) return y*W+x end
local function select_world(name)
  world = name
  rows = world=="trail" and trail_rows or world=="gallery" and gallery_rows or museum_rows
  local templates = world=="gallery" and gallery_objects or world=="museum" and museum_objects or trail_objects
  objects, by_id, on_tile = {}, {}, {}
  guide, guided, guide_goal, escort = nil, false, nil, nil
  for _, template in ipairs(templates) do
    local object={}
    for key, value in pairs(template) do object[key]=value end
    objects[#objects+1]=object
    by_id[object.id] = object
    on_tile[tile(object.x,object.y)] = object
    if object.kind=="guide" then guide=object; object.face="down" end
  end
end
local layers = {"leaf","mask","glass"}
local names = {leaf="a folha",mask="a máscara",glass="o vidro"}
local goals = {"guava","door","sun","viewer"}
local hints = {
  "Aperte E perto de Íris ou toque numa folha para coletar.",
  "Entre na cabana e monte a prensa.",
  "Cruze a ponte até a clareira.",
  "Compare os ensaios na mesa de luz.",
  "Impressão registrada no caderno.",
}
local procedures = {
  "Na bancada, coloque a folha sobre o vidro da base.",
  "Folha no lugar. Agora coloque a máscara.",
  "Máscara no lugar. Feche com o vidro de cima.",
  "Vidro no lugar. Pegue a prensa.",
}
local layer_actions = {"Colocar folha", "Colocar máscara", "Fechar com vidro", "Pegar prensa"}

local pushes = 0 -- empurrões seguidos contra o guia
local state, path, trail, guidance, story, story_playing, arrival, story_pose, story_light
local museum_stops = {
  concept="A folha é a superfície da imagem. Repare no que a máscara protege.",
  plants="Na lupa, procure por onde passam as nervuras.",
  history="Uma imagem de contato pode guardar a memória de um lugar.",
  fossils="Compare o lado de fora da concha com as câmaras internas.",
  sky="No meu projeto de observação, vamos praticar apontar, focar e registrar.",
  light="Observe a região que a máscara deixa na sombra.",
  image="Procure onde o desenho e as nervuras aparecem juntos.",
  art="Qual única variável você mudaria no próximo ensaio?",
}
local indoor_tasks = {
  museum="Explore as vitrines ou fale com o professor Delton.",
  gallery="Visite os três quadros. No estúdio você pode criar uma ficha para o mural."
}
local exit_routes = {museum="museum",trail="game",lab="lab",gallery="gallery"}
local notice, detail, effect
local function say(text, panel, animation)
  notice, detail, effect = text, panel or "", animation or ""
end
local function inside(x,y)
  return world=="trail" and x>=5 and x<=9 and y>=4 and y<=5
end
local function doorway(x,y)
  return world=="trail" and x==door[1] and y==door[2]
end
-- Só se entra ou sai da cabana pela porta: as laterais são parede.
local function wall_between(ax,ay,bx,by)
  return inside(ax,ay)~=inside(bx,by) and not doorway(ax,ay) and not doorway(bx,by)
end
local function guide_at(x,y)
  return guide~=nil and guide.x==x and guide.y==y
end
local function standable(x,y)
  if x<0 or x>=W or y<0 or y>=H then return false end
  local terrain = rows[y+1]:sub(x+1,x+1)
  if terrain=="c" then return doorway(x,y) or inside(x,y) and not on_tile[tile(x,y)] end
  local object=on_tile[tile(x,y)]
  return terrain~="T" and terrain~="W" and terrain~="#" and (not object or object.kind=="guide")
end
local function next_goal()
  if world~="trail" then
    for _, object in ipairs(objects) do
      if object.kind=="case" and not state.seen[object.id] then return object.id end
    end
    return world=="gallery" and "legenda" or ""
  elseif state.stage==2 and inside(state.x,state.y) then return "door"
  elseif state.stage==2 and not state.shade then return "shade"
  elseif state.stage~=1 or not inside(state.x,state.y) then
    return goals[state.stage+1] or ""
  end
  return "press"
end
local function task()
  if world~="trail" then return indoor_tasks[world] end
  if inside(state.x,state.y) and state.stage==1 then return procedures[state.layers+1] end
  if inside(state.x,state.y) and state.stage==2 then return "Saia pela porta com a prensa."
  elseif state.stage==2 and not state.shade then return "Teste a prensa sob a copa." end
  return hints[state.stage+1]
end
local function toggle_guide()
  if not guide then return end
  guided, guide_goal, escort = not guided, nil, nil
  state.tour_ready=false
  say(guided and (world=="museum" and "Vamos juntos. Em cada parada, você decide quando seguir." or "Me acompanhe.") or task())
end
local function reset_route() path, trail, arrival = {}, "", nil end
local function set_position(x,y,dir)
  local was_inside, was_door = inside(state.x,state.y), doorway(state.x,state.y)
  state.x, state.y, state.face = x,y,dir
  if doorway(x,y) and not was_inside then
    say("A porta abriu. Mais um passo para entrar.")
  elseif not was_inside and inside(x,y) then
    say(state.stage==0 and "A prensa está pronta para receber uma folha. Escolha uma na trilha." or task(),nil,"arrive")
  elseif was_door and not inside(x,y) then
    say(task())
  end
end
local function use(object)
  local id = object.id
  if exit_routes[id] then
    return say("Seguindo para "..object.label..".",nil,"go:"..exit_routes[id])
  elseif object.kind=="case" then
    local new = not state.seen[id]
    state.seen[id] = true
    if new then state.stage = state.stage + 1 end
    if world=="museum" and guided then state.tour_ready=true; escort=nil end
    local message = guided and museum_stops[id] or "Vitrine aberta."
    return say(message,id,new and "record" or "")
  elseif object.kind=="display" then return say(object.label,id)
  elseif id=="delton" then
    if next_goal()=="" then return say("O tour terminou. A bancada fica à direita.", "guide") end
    return say(guided and "Quer continuar por conta própria?" or "Sou Delton. Posso acompanhar você pelo acervo e mostrar meu projeto de observação astronômica.",id)
  elseif id=="iris" then
    if state.stage==4 then return say("Sua impressão está no caderno.", "guide") end
    return say(guided and "Continuar por conta própria?" or "Quer que eu guie a trilha?",id)
  elseif id=="creek" then return say("A água corta a trilha. Use a ponte de madeira para cruzar o riacho.","water")
  elseif object.kind=="leaf" then
    if id==state.sample then return end
    if state.stage==0 then
      state.sample, state.stage = id,1
      on_tile[tile(object.x,object.y)]=nil
      return say("Você pegou uma folha. "..object.label.." está no inventário.",id,"collect")
    end
    return say("Observe as diferenças entre as folhas e suas nervuras.", id)
  elseif object.kind=="tool" then
    if not inside(state.x,state.y) then return end
    if state.stage==0 then return say("Registre uma folha da trilha para usar esta bancada.") end
    if state.stage>1 then return say("A prensa já saiu da bancada.") end
    if id=="press" then
      if state.layers==3 then
        state.stage=2
        return say("Prensa montada! Saia pela porta e leve-a à luz.",nil,"pack")
      end
      local item = state.held
      state.held = ""
      if item~="" and item~=layers[state.layers+1] then
        return say(procedures[state.layers+1].." A peça voltou à prateleira.",nil,"retry")
      end
      state.layers=state.layers+1
      return say(procedures[state.layers+1],nil,"layer")
    end
    for index=1,state.layers do
      if layers[index]==id then return say("Essa camada já está sobre a prensa.") end
    end
    if state.held~="" then return say("Leve a peça que você está segurando até a prensa.") end
    state.held=id
    return say("Você pegou "..names[id]..". Agora vá à prensa.",nil,"pick")
  elseif id=="shade" then
    if state.stage<2 then return say("Volte com a prensa para comparar sombra e sol.") end
    local first = not state.shade
    state.shade=true
    return say("A copa filtra a luz. Agora exponha a mesma folha do outro lado da ponte.", "shade", first and "expose" or "")
  elseif id=="sun" then
    if state.stage<2 then return say("Monte a prensa na cabana antes de testar o sol.") end
    if state.stage==2 and not state.shade then return say("Compare sob a copa primeiro. A mesa de sombra fica antes da ponte.") end
    if state.stage==2 then
      state.stage=3
      return say("Prensa exposta! A luz clareia mais a parte descoberta. Procure a mesa de luz.",nil,"expose")
    end
    return say("A área coberta pela máscara conserva mais da cor da folha.", "sun")
  elseif id=="viewer" then
    if state.stage<3 then return say("Exponha a prensa na clareira primeiro.") end
    if state.stage==3 then
      return say("Compare os dois ensaios. Qual mostrou o contorno com mais nitidez?", "compare")
    end
    story, story_playing, story_pose = 1,true,0
    return say("Acompanhe a preparação e a revelação nesta mesa.", "story")
  end
end
local function near(object,x,y)
  local distance=math.abs(x-object.x)+math.abs(y-object.y)
  return distance==1 or distance==0 and object.kind=="guide"
end
-- Na diagonal, os dois lados da quina precisam estar livres.
local function corner_free(x,y,d)
  return d[1]==0 or d[2]==0 or standable(x+d[1],y) and standable(x,y+d[2])
end
local function find_path(object,x,y,origin,allow_visitor,pass_guide)
  local function goal(px,py)
    if object then return near(object,px,py) end
    return x==px and y==py
  end
  local start=origin or state
  local queue, visited = {{x=start.x,y=start.y}}, {[tile(start.x,start.y)]=true}
  for index=1,W*H do
    local node = queue[index]
    if not node then break end
    if goal(node.x,node.y) then
      local steps = {}
      while node.parent do
        table.insert(steps,1,node)
        node=node.parent
      end
      return steps
    end
    for _, d in ipairs(eight_ways) do
      local nx,ny=node.x+d[1],node.y+d[2]
      local key=tile(nx,ny)
      local allowed=not wall_between(node.x,node.y,nx,ny) and corner_free(node.x,node.y,d) and
        (origin and not inside(nx,ny) and not doorway(nx,ny) and (allow_visitor or nx~=state.x or ny~=state.y) or
        not origin and (pass_guide or not guide_at(nx,ny)))
      if allowed and standable(nx,ny) and not visited[key] then
        visited[key]=true
        queue[#queue+1]={x=nx,y=ny,dir=d[3],parent=node}
      end
    end
  end
end
local function facing(object)
  for _, d in ipairs(directions) do
    if state.x+d[1]==object.x and state.y+d[2]==object.y then return d[3] end
  end
end
local function move_guide(step)
  on_tile[tile(guide.x,guide.y)]=nil
  guide.x,guide.y,guide.face=step.x,step.y,step.dir
  on_tile[tile(guide.x,guide.y)]=guide
end
-- O guia abre passagem: vai para um lado livre ou troca de lugar com quem visita.
local function yield_guide()
  for _, d in ipairs(directions) do
    local x,y=guide.x+d[1],guide.y+d[2]
    if not inside(x,y) and not doorway(x,y) and standable(x,y) and not (x==state.x and y==state.y) then
      move_guide({x=x,y=y,dir=d[3]})
      return true
    end
  end
  if doorway(state.x,state.y) or inside(state.x,state.y) or on_tile[tile(state.x,state.y)] then return false end
  move_guide({x=state.x,y=state.y,dir=guide.face})
  return true
end
local function at_checkpoint(target)
  local prompts={guava="Coleta · Pegue uma folha da goiabeira.",door="Cabana · Entre para montar a prensa.",
    shade="Sombra · Faça a primeira exposição.",sun="Clareira · Exponha a prensa ao sol.",viewer="Mesa de luz · Compare os ensaios."}
  say((world=="museum" and museum_stops[target.id]) or prompts[target.id] or task())
end
local function plan_escort(target)
  local journey
  if target.kind=="door" then journey=find_path(nil,7,7,nil,nil,true)
  else journey=find_path(target,nil,nil,nil,nil,true) end
  if not journey then return end
  guide_goal=target.id
  if #journey==0 then
    state.face=facing(target) or state.face
    at_checkpoint(target)
    return
  end
  local first=journey[1]
  local approach=find_path(nil,first.x,first.y,guide) or find_path(nil,first.x,first.y,guide,true)
  if approach then escort={approach=approach,journey=journey,target=target} end
end
local function walk_escort()
  if #escort.approach>0 then
    move_guide(table.remove(escort.approach,1))
    return
  end
  local step=table.remove(escort.journey,1)
  local next_step=escort.journey[1]
  if next_step then
    move_guide(next_step)
  else
    for _, direction in ipairs({"right","left","down","up"}) do
      local d=by_dir[direction]
      local x,y=step.x+d[1],step.y+d[2]
      if not inside(x,y) and not doorway(x,y) and standable(x,y) and not (x==state.x and y==state.y) then
        move_guide({x=x,y=y,dir=d[3]})
        break
      end
    end
  end
  set_position(step.x,step.y,step.dir)
  if not next_step then
    state.face=facing(escort.target) or state.face
    guide.face="down"
    at_checkpoint(escort.target)
    escort=nil
  end
end
local function plan_guide()
  if not guided or detail~="" then return end
  local target=by_id[next_goal()]
  if not target then
    guided, guide_goal=false,nil
    return
  end
  if world=="trail" and (inside(state.x,state.y) or doorway(state.x,state.y) or #path>0) then return end
  if world=="museum" and (state.tour_ready or #path>0) then return end
  if guide_goal==target.id then return end
  plan_escort(target)
end
local function companion_step()
  if world~="museum" or not guided or escort or detail~="" then return nil end
  if math.abs(guide.x-state.x)+math.abs(guide.y-state.y)<3 then return nil end
  local steps=find_path({x=state.x,y=state.y},nil,nil,guide)
  return steps and steps[1] or nil
end
local function continue_tour()
  if world~="museum" or not guided or detail~="" then return end
  reset_route()
  state.tour_ready, guide_goal=false,nil
  say("Vamos à próxima vitrine.")
end
local function marks(steps)
  local positions={}
  for _, step in ipairs(steps or {}) do positions[#positions+1]=step.x..","..step.y end
  return table.concat(positions,";")
end
local function nearby()
  local d = by_dir[state.face]
  local nx,ny = state.x+d[1],state.y+d[2]
  if nx>=0 and nx<W and ny>=0 and ny<H then
    local front = on_tile[tile(nx,ny)]
    if front and front.kind~="door" then return front end
  end
  local close, active
  for _, object in ipairs(objects) do
    if object.kind~="door" and near(object,state.x,state.y) then
      close=close or object
      if object.id==next_goal() then active=object end
    end
  end
  return active or close
end
local function walk_to(object,x,y,activate)
  reset_route()
  local destination=object
  if object and object.kind=="leaf" and object.id==state.sample then return end
  if not object and not standable(x,y) then return say("Toque numa parte livre do caminho.") end
  if object and object.kind=="tool" and not inside(state.x,state.y) then return end
  if object and object.kind=="door" then
    local leaving=inside(state.x,state.y) or doorway(state.x,state.y) and state.face=="down"
    x,y=7,leaving and 7 or 5
    object=nil
  elseif object and near(object,state.x,state.y) then
    state.face=facing(object) or state.face
    return use(object)
  end
  local steps=find_path(object,x,y) or find_path(object,x,y,nil,nil,true)
  if not steps then return say("Procure uma passagem livre.") end
  path,trail,arrival=steps,marks(steps),activate and destination or nil
end
local function step(dir)
  if escort then
    if world~="museum" then return end
    escort=nil
    state.tour_ready=true
  end
  reset_route()
  local d=by_dir[dir] or diagonals[dir]
  if not d then return end
  if detail~="" then say(task()) end
  local function open(dx,dy)
    return standable(state.x+dx,state.y+dy) and not wall_between(state.x,state.y,state.x+dx,state.y+dy)
  end
  if d[1]~=0 and d[2]~=0 and not (open(d[1],d[2]) and corner_free(state.x,state.y,d)) then
    -- Diagonal bloqueada: desliza junto da parede pelo lado que estiver livre.
    if open(d[1],0) then d={d[1],0,d[3]}
    elseif open(0,d[2]) then d={0,d[2],d[2]<0 and "up" or "down"}
    else state.face=d[3]; pushes=0; return end
  end
  dir=d[3]
  state.face=dir
  local x,y=state.x+d[1],state.y+d[2]
  if not standable(x,y) or wall_between(state.x,state.y,x,y) then pushes=0; return end
  if guide_at(x,y) then
    -- Sólido, mas nunca prende ninguém: insistindo, o guia dá licença.
    pushes=pushes+1
    if pushes<6 or not yield_guide() then return end
    say(guide.label.." abriu passagem.")
  end
  pushes=0
  set_position(x,y,dir)
end
local function tick()
  if escort and detail=="" then walk_escort(); return end
  local companion=companion_step()
  if companion then move_guide(companion) end
  if #path==0 then return end
  local next_step=table.remove(path,1)
  if detail~="" then say(task()) end
  if guide_at(next_step.x,next_step.y) and not yield_guide() then reset_route(); return end
  set_position(next_step.x,next_step.y,next_step.dir)
  trail=marks(path)
  if #path==0 then
    local object=arrival or nearby()
    local activate=arrival~=nil
    arrival=nil
    if object and near(object,state.x,state.y) and object.kind~="door" then
      state.face=facing(object) or state.face
      if activate then use(object) end
    end
  end
end
local function reachable_door()
  if world~="trail" then return false end
  local d=by_dir[state.face]
  return doorway(state.x,state.y) or doorway(state.x+d[1],state.y+d[2]) or
    state.x==7 and (state.y==7 and state.stage==1 or state.y==5 and state.stage==2)
end
local function act()
  if escort then return end
  reset_route()
  if reachable_door() then return walk_to(by_id.door) end
  local object=nearby()
  if world=="museum" and guided and state.tour_ready and
    (not object or object.kind=="guide" or object.kind=="case" and state.seen[object.id]) then
    return continue_tour()
  end
  if object then return walk_to(object) end
  if world=="trail" and guided and not inside(state.x,state.y) and next_goal()~="" then
    guide_goal=nil
    return say("Me acompanhe.")
  end
  say("Aproxime-se de um ponto do mapa para interagir.")
end
local function init(x,y,face,stage,sample,count,held,shade,chosen_light)
  select_world("trail")
  guidance, story, story_playing, story_pose, story_light = false,0,false,0,chosen_light=="shade" and "shade" or "sun"
  local chosen=sample=="guava" or sample=="monstera"
  local progress=chosen and math.max(0,math.min(4,math.floor(tonumber(stage) or 0))) or 0
  state={x=4,y=10,face=by_dir[face] and face or "right",stage=progress,
    sample=chosen and sample or "",layers=progress>=2 and 3 or progress==1 and math.max(0,math.min(3,math.floor(tonumber(count) or 0))) or 0,
    held="",shade=shade=="1" or progress>=3}
  if state.sample~="" then
    local selected=by_id[state.sample]
    on_tile[tile(selected.x,selected.y)]=nil
  end
  if progress==1 and names[held] then
    local already=false
    for i=1,state.layers do if layers[i]==held then already=true end end
    if not already then state.held=held end
  end
  x,y=math.floor(tonumber(x) or 4),math.floor(tonumber(y) or 10)
  if standable(x,y) and not guide_at(x,y) then state.x,state.y=x,y end
  pushes=0
  reset_route()
  say(task())
end
local function start_indoor(name,x,y,face,seen)
  select_world(name)
  guidance, story, story_playing, story_pose = false,0,false,0
  state={x=11,y=11,face="up",stage=0,sample="",layers=0,held="",shade=false,seen={},tour_ready=false}
  local px,py=tonumber(x),tonumber(y)
  if px and py and standable(px,py) and not guide_at(px,py) then state.x,state.y=px,py end
  if by_dir[face] then state.face=face end
  for id in (seen or ""):gmatch("[%a]+") do
    if by_id[id] and by_id[id].kind=="case" and not state.seen[id] then
      state.seen[id]=true
      state.stage=state.stage+1
    end
  end
  reset_route()
  say(indoor_tasks[world])
end
local function visible_objects(companion)
  local result={}
  local indoors=inside(state.x,state.y)
  for _, o in ipairs(objects) do
    if (o.kind~="tool" or indoors and state.stage<=1) and not (o.kind=="leaf" and o.id==state.sample) then
      local label, status = o.label,""
      if o.id=="door" and indoors then label="Sair"
      elseif o.id=="press" then label=layer_actions[state.layers+1]
      elseif world~="trail" and state.seen[o.id] then status="seen"
      elseif o.kind=="tool" then
        for i=1,state.layers do if layers[i]==o.id then status="taken" end end
        if state.held==o.id then status="taken" end
      end
      local moving=o==guide and detail=="" and (escort or companion)
      result[#result+1]=table.concat({o.id,o.x,o.y,label,o.kind,status,o.face or "",moving and 1 or 0},string.char(31))
    end
  end
  return table.concat(result,string.char(29))
end
local function view()
  plan_guide()
  local companion=companion_step()
  if guidance and #path==0 then
    local object=by_id[next_goal()]
    if object and object.kind=="door" then
      trail=marks(find_path(nil,7,inside(state.x,state.y) and 5 or 7))
    else
      trail=object and marks(find_path(object)) or ""
    end
  end
  local local_target = reachable_door() and by_id.door or nearby()
  local seen={}
  if world~="trail" then
    for _, o in ipairs(objects) do if state.seen[o.id] then seen[#seen+1]=o.id end end
  end
  return table.concat({
    state.x,state.y,state.face,state.stage,state.sample,state.layers,state.held,state.shade and 1 or 0,
    inside(state.x,state.y) and 1 or 0,#path>0 and 1 or 0, next_goal(),notice,detail,effect,trail,visible_objects(companion),
    local_target and local_target.id or "", doorway(state.x,state.y) and 1 or 0, table.concat(seen,","),story,story_playing and 1 or 0,
    guidance and 1 or 0, story_pose, guided and 1 or 0,
    detail=="" and (escort and "escort" or companion and "walk") or "",
    state.tour_ready and guided and 1 or 0, story_light or "sun"
  },string.char(30))
end
local function advance_story(tick)
  if tick and story_pose<2 then story_pose=story_pose+1
  elseif story<5 then story,story_pose=story+1,story_playing and 0 or 2
  else story_playing=false; say("O desenho aparece pelo contraste no tecido da folha.", "print") end
end
-- Fengari passa o contexto JavaScript como primeiro argumento.
return function(_, event, a,b,c,d,e,f,g,h,i)
  effect=""
  if event=="init" then init(a,b,c,d,e,f,g,h,i)
  elseif event=="museum" or event=="gallery" then start_indoor(event,a,b,c,d)
  elseif event=="tick" then tick()
  elseif event=="step" then step(a)
  elseif event=="use" then
    if detail=="story" then advance_story(false)
    elseif guide and detail==guide.id then toggle_guide()
    elseif detail~="" then say(task())
    else act() end
  elseif event=="inspect" then
    local object=by_id[a]
    if object then
      if world=="museum" and escort then state.tour_ready=true end
      escort=nil
      walk_to(object,nil,nil,world=="trail")
    end
  elseif event=="tile" then
    local x,y=tonumber(a),tonumber(b)
    if x and y and x>=0 and x<W and y>=0 and y<H then
      if world=="museum" and escort then state.tour_ready=true end
      escort=nil
      walk_to(on_tile[tile(x,y)],x,y,world=="trail")
    end
  elseif event=="goal" then
    guidance=not guidance
  elseif event=="pause-escort" and escort then
    escort=nil
    if world=="museum" then state.tour_ready=true; say("Estou com você. Avise quando quiser a próxima vitrine.")
    else say("Você pode caminhar. Aperte E num trecho livre para retomar com Íris.") end
  elseif event=="tour-next" then
    continue_tour()
  elseif event=="book" then
    reset_route()
    if world~="trail" then say(indoor_tasks[world],"guide")
    elseif state.stage==1 and inside(state.x,state.y) then say(procedures[state.layers+1])
    elseif state.stage==4 then say("Compare sob menos e mais luz. Mantivemos a folha e a máscara.", "print")
    elseif state.sample~="" then say(task(),state.sample)
    else say(task(),"guide") end
  elseif event=="contrast" and world=="trail" and detail=="compare" then
    if a=="sun" or a=="shade" then
      state.stage=4
      story_light=a
      story,story_playing,story_pose=1,true,0
      local summary=a=="sun" and "No modelo, o sol deixou o contorno mais nítido." or "Sob a copa, o modelo mostra um contorno mais suave."
      say(summary.." Veja como o ensaio foi feito.","story","finish")
    end
  elseif event=="film-go" and detail=="story" then
    local step=tonumber(a)
    if step and step>=1 and step<=5 and step==math.floor(step) then story,story_playing=step,false end
  elseif event=="film-play" and detail=="story" then story_playing=not story_playing
    if not story_playing then story_pose=2 end
  elseif (event=="film-next" or event=="film-tick" and story_playing) and detail=="story" then
    advance_story(event=="film-tick")
  elseif event=="film-replay" and world=="trail" and state.stage==4 then
    story, story_playing, story_pose = 1,true,0
    say("Acompanhe a preparação e a revelação.", "story")
  elseif event=="close" then say(task())
  end
  return view()
end

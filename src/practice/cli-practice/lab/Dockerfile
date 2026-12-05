# The Linux machine the Command Line Lessons' Terminal Lab output comes from: Debian with GNU bash and coreutils,
# zsh, man pages, less, ps/top and sudo, and a user called sam on a computer called laptop.
#
#   docker build -t learn-cli-lab src/practice/cli-practice/lab
#   docker run --rm -it --hostname laptop -v "$PWD/src/practice/cli-practice:/home/sam/learn/src/practice/cli-practice:ro" learn-cli-lab
#
# Inside: bash learn/src/practice/cli-practice/setup.sh && cd learn-cli-practice
FROM debian:13.8
RUN apt-get update \
  && apt-get install -y --no-install-recommends man-db manpages less procps psmisc zsh sudo file nano ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && useradd --create-home --shell /bin/bash sam \
  && echo 'sam ALL=(ALL) NOPASSWD:ALL' >/etc/sudoers.d/sam \
  && useradd --create-home --shell /bin/bash priya
USER sam
WORKDIR /home/sam
ENV LANG=C.UTF-8 TERM=xterm-256color
CMD ["bash", "-l"]

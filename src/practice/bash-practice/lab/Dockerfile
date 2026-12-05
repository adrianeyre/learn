# The Linux machine the Bash Scripting Lessons' Terminal Lab output comes from: Debian with GNU bash 5, Git, cron
# and flock, the pinned shellcheck and bats-core (installed by the practice repository's own tools/install.sh), and
# a user called sam on a computer called laptop.
#
#   docker build -t learn-bash-lab -f src/practice/bash-practice/lab/Dockerfile src/practice/bash-practice
#   docker run --rm -it --hostname laptop -v "$PWD/src/practice/bash-practice:/home/sam/learn/src/practice/bash-practice:ro" learn-bash-lab
#
# Inside: bash learn/src/practice/bash-practice/setup.sh && cd learn-bash-practice
# Lesson 10 needs cron running: sudo service cron start
FROM debian:13.8
RUN apt-get update \
  && apt-get install -y --no-install-recommends git cron curl ca-certificates nano less procps sudo man-db \
  && rm -rf /var/lib/apt/lists/* \
  && useradd --create-home --shell /bin/bash sam \
  && echo 'sam ALL=(ALL) NOPASSWD:ALL' >/etc/sudoers.d/sam
COPY snapshots/01-start/tools/install.sh /tmp/install.sh
RUN bash /tmp/install.sh /usr/local && rm /tmp/install.sh
USER sam
WORKDIR /home/sam
ENV LANG=C.UTF-8 TERM=xterm-256color TZ=Europe/London
CMD ["bash", "-l"]
